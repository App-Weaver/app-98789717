"use server";

import { revalidatePath } from "next/cache";
import { getAuth, getCurrentUser } from "@/lib/auth/server";
import { removeAvatar, updateAvatar, updateDisplayName } from "@/lib/db";

export type ProfileState = { error?: string; saved?: number };

const MAX_AVATAR_BYTES = 512 * 1024;

function sniffImage(buf: Buffer): string | null {
  if (buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image/jpeg";
  if (buf.length > 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])))
    return "image/png";
  if (buf.length > 12 && buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP")
    return "image/webp";
  return null;
}

export async function updateProfileAction(_prev: ProfileState, formData: FormData): Promise<ProfileState> {
  const user = await getCurrentUser();
  if (!user) return { error: "You must be signed in to edit your profile." };

  const name = String(formData.get("name") ?? "").trim();
  if (!name) return { error: "Display name cannot be empty." };
  if (name.length > 50) return { error: "Display name must be 50 characters or fewer." };

  const avatar = formData.get("avatar");
  let avatarData: { mime: string; buf: Buffer } | null = null;
  if (avatar instanceof File && avatar.size > 0) {
    if (avatar.size > MAX_AVATAR_BYTES) return { error: "Picture must be 512 KB or smaller." };
    const buf = Buffer.from(await avatar.arrayBuffer());
    const mime = sniffImage(buf);
    if (!mime) return { error: "Picture must be a JPEG, PNG or WebP image." };
    avatarData = { mime, buf };
  }

  await updateDisplayName(user.id, name);
  if (avatarData) await updateAvatar(user.id, avatarData.mime, avatarData.buf);
  else if (formData.get("removeAvatar") === "1") await removeAvatar(user.id);

  try {
    await getAuth().updateUser({ name });
  } catch (err) {
    console.warn("[profile] could not sync name to Neon Auth", err);
  }

  revalidatePath("/feed");
  revalidatePath("/profile");
  return { saved: Date.now() };
}
