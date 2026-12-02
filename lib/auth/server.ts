import "server-only";
import { createNeonAuth } from "@neondatabase/auth/next/server";
import { connection } from "next/server";

let instance: ReturnType<typeof createNeonAuth> | undefined;

export function getAuth() {
  if (!instance) {
    const baseUrl = process.env.NEON_AUTH_BASE_URL;
    const secret = process.env.NEON_AUTH_COOKIE_SECRET;
    if (!baseUrl || !secret) {
      throw new Error("NEON_AUTH_BASE_URL and NEON_AUTH_COOKIE_SECRET must be set");
    }
    instance = createNeonAuth({ baseUrl, cookies: { secret } });
  }
  return instance;
}

export type SessionUser = { id: string; name: string; email: string };

export async function getCurrentUser(): Promise<SessionUser | null> {
  await connection();
  const { data } = await getAuth().getSession();
  const user = data?.user;
  if (!user?.id) return null;
  return { id: user.id, name: user.name || user.email, email: user.email };
}
