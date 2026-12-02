import "server-only";
import { neon, type NeonQueryFunction } from "@neondatabase/serverless";
import { runMigrations } from "@/db/migrations.mjs";

let sqlClient: NeonQueryFunction<false, false> | undefined;
let ready: Promise<unknown> | undefined;

async function db() {
  if (!sqlClient) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("DATABASE_URL must be set");
    sqlClient = neon(url);
  }
  ready ??= runMigrations(sqlClient).catch((err) => {
    ready = undefined;
    throw err;
  });
  await ready;
  return sqlClient;
}

export type Message = {
  id: string;
  user_id: string;
  author_name: string;
  avatar_url: string | null;
  body: string;
  created_at: string;
};

export function avatarUrl(userId: string, version: Date | string | null | undefined) {
  if (!version) return null;
  return `/api/avatars/${encodeURIComponent(userId)}?v=${new Date(version).getTime()}`;
}

function toMessage(row: Record<string, unknown>): Message {
  return {
    id: String(row.id),
    user_id: String(row.user_id),
    author_name: String(row.author_name),
    avatar_url: avatarUrl(String(row.user_id), row.avatar_updated_at as string | null),
    body: String(row.body),
    created_at: new Date(row.created_at as string).toISOString(),
  };
}

export async function listMessages(limit = 200): Promise<Message[]> {
  const sql = await db();
  const rows = await sql`
    SELECT m.id::text, m.user_id, COALESCE(p.display_name, m.author_name) AS author_name,
           p.avatar_updated_at, m.body, m.created_at
    FROM public.messages m
    LEFT JOIN public.profiles p ON p.user_id = m.user_id
    ORDER BY m.id DESC
    LIMIT ${limit}`;
  return rows.map(toMessage);
}

export async function listMessagesAfter(afterId: string, limit = 100): Promise<Message[]> {
  const sql = await db();
  const rows = await sql`
    SELECT m.id::text, m.user_id, COALESCE(p.display_name, m.author_name) AS author_name,
           p.avatar_updated_at, m.body, m.created_at
    FROM public.messages m
    LEFT JOIN public.profiles p ON p.user_id = m.user_id
    WHERE m.id > ${afterId}::bigint
    ORDER BY m.id ASC
    LIMIT ${limit}`;
  return rows.map(toMessage);
}

export async function latestMessageId(): Promise<string> {
  const sql = await db();
  const rows = await sql`SELECT COALESCE(MAX(id), 0)::text AS id FROM public.messages`;
  return String(rows[0].id);
}

export async function createMessage(userId: string, authorName: string, body: string) {
  const sql = await db();
  await sql`
    INSERT INTO public.messages (user_id, author_name, body)
    VALUES (${userId}, ${authorName}, ${body})`;
}

export type Profile = { display_name: string | null; avatar_url: string | null };

export async function getProfile(userId: string): Promise<Profile> {
  const sql = await db();
  const rows = await sql`
    SELECT display_name, avatar_updated_at FROM public.profiles WHERE user_id = ${userId}`;
  const row = rows[0];
  return {
    display_name: (row?.display_name as string | null) ?? null,
    avatar_url: avatarUrl(userId, row?.avatar_updated_at as string | null),
  };
}

export async function updateDisplayName(userId: string, displayName: string) {
  const sql = await db();
  await sql`
    INSERT INTO public.profiles (user_id, display_name) VALUES (${userId}, ${displayName})
    ON CONFLICT (user_id) DO UPDATE SET display_name = EXCLUDED.display_name, updated_at = now()`;
}

export async function updateAvatar(userId: string, mime: string, data: Buffer) {
  const sql = await db();
  const b64 = data.toString("base64");
  await sql`
    INSERT INTO public.profiles (user_id, avatar, avatar_mime, avatar_updated_at)
    VALUES (${userId}, decode(${b64}, 'base64'), ${mime}, now())
    ON CONFLICT (user_id) DO UPDATE SET avatar = EXCLUDED.avatar, avatar_mime = EXCLUDED.avatar_mime,
      avatar_updated_at = now(), updated_at = now()`;
}

export async function removeAvatar(userId: string) {
  const sql = await db();
  await sql`
    UPDATE public.profiles SET avatar = NULL, avatar_mime = NULL, avatar_updated_at = NULL, updated_at = now()
    WHERE user_id = ${userId}`;
}

export async function getAvatar(userId: string): Promise<{ mime: string; data: Buffer } | null> {
  const sql = await db();
  const rows = await sql`
    SELECT avatar_mime, encode(avatar, 'base64') AS avatar FROM public.profiles
    WHERE user_id = ${userId} AND avatar IS NOT NULL`;
  const row = rows[0];
  if (!row) return null;
  return { mime: String(row.avatar_mime), data: Buffer.from(String(row.avatar), "base64") };
}
