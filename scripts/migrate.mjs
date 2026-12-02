import { neon } from "@neondatabase/serverless";
import { runMigrations } from "../db/migrations.mjs";

if (!process.env.DATABASE_URL) {
  console.warn("[migrate] DATABASE_URL not set; skipping migrations.");
  process.exit(0);
}

const ran = await runMigrations(neon(process.env.DATABASE_URL));
console.log(ran.length ? `[migrate] applied: ${ran.join(", ")}` : "[migrate] up to date");
