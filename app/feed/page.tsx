import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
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

function formatTime(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }).format(new Date(value)) + " UTC";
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
          <span className="text-zinc-600 dark:text-zinc-400">
            Signed in as <strong className="text-zinc-900 dark:text-zinc-100">{user.name}</strong>
          </span>
          <form action={signOutAction}>
            <button type="submit" className="rounded-full border border-zinc-300 px-3 py-1 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-900">
              Sign out
            </button>
          </form>
        </div>
      </header>

      <PostForm />

      <h2 className="mt-8 mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-500">All messages</h2>
      {messages.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-zinc-300 p-8 text-center text-zinc-500 dark:border-zinc-700">
          No messages yet. Be the first to post!
        </p>
      ) : (
        <ul className="flex flex-col divide-y divide-zinc-200 overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-950">
          {messages.map((m) => (
            <li key={m.id} className="flex gap-3 p-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sky-100 font-bold text-sky-700 dark:bg-sky-900 dark:text-sky-200">
                {m.author_name.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline gap-x-2">
                  <span className="font-semibold">{m.author_name}</span>
                  {m.user_id === user.id && <span className="text-xs text-sky-600">you</span>}
                  <time dateTime={new Date(m.created_at).toISOString()} className="text-xs text-zinc-500">
                    {formatTime(m.created_at)}
                  </time>
                </div>
                <p className="mt-1 whitespace-pre-wrap break-words">{m.body}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
