import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import Avatar from "@/components/Avatar";
import LiveFeed from "@/components/LiveFeed";
import PostForm from "@/components/PostForm";
import { getCurrentUser } from "@/lib/auth/server";
import { listMessages } from "@/lib/db";
import { signOutAction } from "../auth/actions";

export const metadata: Metadata = { title: "Feed · Chirp" };

export default function FeedPage() {
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-8">
      <Suspense fallback={<p className="text-zinc-500">Loading feed…</p>}>
        <Feed />
      </Suspense>
    </main>
  );
}

async function Feed() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/sign-in");

  const messages = await listMessages();

  return (
    <>
      <header className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Chirp</h1>
        <div className="flex items-center gap-3 text-sm">
          <Link
            href="/profile"
            className="flex items-center gap-2 rounded-full py-1 pr-3 pl-1 hover:bg-zinc-100 dark:hover:bg-zinc-900"
            title="Edit profile"
          >
            <Avatar name={user.name} src={user.avatarUrl} size="sm" />
            <strong className="text-zinc-900 dark:text-zinc-100">{user.name}</strong>
          </Link>
          <form action={signOutAction}>
            <button type="submit" className="rounded-full border border-zinc-300 px-3 py-1 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-900">
              Sign out
            </button>
          </form>
        </div>
      </header>

      <PostForm />

      <LiveFeed initial={messages} currentUserId={user.id} />
    </>
  );
}
