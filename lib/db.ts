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
  body: string;
  created_at: string;
};

function toMessage(row: Record<string, unknown>): Message {
  return {
    id: String(row.id),
    user_id: String(row.user_id),
    author_name: String(row.author_name),
    body: String(row.body),
    created_at: new Date(row.created_at as string).toISOString(),
  };
}

export async function listMessages(limit = 200): Promise<Message[]> {
  const sql = await db();
  const rows = await sql`
    SELECT id::text, user_id, author_name, body, created_at
    FROM public.messages
    ORDER BY id DESC
    LIMIT ${limit}`;
  return rows.map(toMessage);
}

export async function listMessagesAfter(afterId: string, limit = 100): Promise<Message[]> {
  const sql = await db();
  const rows = await sql`
    SELECT id::text, user_id, author_name, body, created_at
    FROM public.messages
    WHERE id > ${afterId}::bigint
    ORDER BY id ASC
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
