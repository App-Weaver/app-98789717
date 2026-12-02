export const migrations = [
  {
    id: "001_create_messages",
    statements: [
      `CREATE TABLE IF NOT EXISTS public.messages (
        id BIGSERIAL PRIMARY KEY,
        user_id TEXT NOT NULL,
        author_name TEXT NOT NULL,
        body TEXT NOT NULL CHECK (char_length(body) BETWEEN 1 AND 280),
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )`,
      `CREATE INDEX IF NOT EXISTS messages_created_at_idx ON public.messages (created_at DESC, id DESC)`,
    ],
  },
];

export async function runMigrations(sql) {
  await sql.query(`CREATE TABLE IF NOT EXISTS public.app_migrations (
    id TEXT PRIMARY KEY,
    applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
  )`);
  const rows = await sql.query("SELECT id FROM public.app_migrations");
  const applied = new Set(rows.map((r) => r.id));
  const ran = [];
  for (const m of migrations) {
    if (applied.has(m.id)) continue;
    await sql.transaction([
      ...m.statements.map((s) => sql.query(s)),
      sql.query("INSERT INTO public.app_migrations (id) VALUES ($1) ON CONFLICT DO NOTHING", [m.id]),
    ]);
    ran.push(m.id);
  }
  return ran;
}
