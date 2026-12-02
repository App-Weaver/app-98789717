"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth/server";
import { createMessage } from "@/lib/db";

export type PostState = { error?: string; ok?: number };

export async function postMessageAction(_prev: PostState, formData: FormData): Promise<PostState> {
  const user = await getCurrentUser();
  if (!user) return { error: "You must be signed in to post." };

  const body = String(formData.get("body") ?? "").trim();
  if (!body) return { error: "Message cannot be empty." };
  if (body.length > 280) return { error: "Messages are limited to 280 characters." };

  await createMessage(user.id, user.name, body);
  revalidatePath("/feed");
  return { ok: Date.now() };
}
