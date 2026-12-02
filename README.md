# Chirp

A small social app built with the Next.js App Router. Signed-in users see one feed with every message from every user and can post their own.

- **Auth:** Neon Auth (`@neondatabase/auth`) email/password sign-up and sign-in. Sessions are checked on the server in `proxy.ts`, in server components and in server actions.
- **Realtime:** the feed subscribes to `/api/messages/stream`, a server-sent events endpoint that verifies the session, then streams new messages as they are posted. Clients reconnect automatically and resume from the last received message ID.
- **Profiles:** `/profile` lets signed-in users change their display name and upload a picture. Pictures are center-cropped and resized to 256×256 JPEG in the browser, validated on the server (JPEG/PNG/WebP, max 512 KB) and stored in `public.profiles`. They are served from `/api/avatars/[userId]` to signed-in users only.
- **Database:** Neon Postgres via `@neondatabase/serverless`, used only on the server.

## Environment variables (server only)

| Name | Purpose |
| --- | --- |
| `DATABASE_URL` | Neon Postgres connection string |
| `NEON_AUTH_BASE_URL` | Neon Auth base URL |
| `NEON_AUTH_COOKIE_SECRET` | Secret (32+ chars) for signing session cookies |

## Migrations

App-owned migrations live in `db/migrations.mjs` and create tables in the `public` schema only (the managed `neon_auth` schema is never modified). They run during `npm run build` when `DATABASE_URL` is set, can be run manually with `npm run db:migrate`, and are also applied lazily at runtime on first database access.

## Development

```bash
npm install
npm run dev
```
