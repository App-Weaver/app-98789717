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

export async function listMessages(limit = 200): Promise<Message[]> {
  const sql = await db();
  const rows = await sql`
    SELECT id::text, user_id, author_name, body, created_at
    FROM public.messages
    ORDER BY created_at DESC, id DESC
    LIMIT ${limit}`;
  return rows as Message[];
}

export async function createMessage(userId: string, authorName: string, body: string) {
  const sql = await db();
  await sql`
    INSERT INTO public.messages (user_id, author_name, body)
    VALUES (${userId}, ${authorName}, ${body})`;
}
