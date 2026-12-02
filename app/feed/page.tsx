import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import Avatar from "@/components/Avatar";
import DecoHeading from "@/components/DecoHeading";
import LiveFeed from "@/components/LiveFeed";
import PostForm from "@/components/PostForm";
import { getCurrentUser } from "@/lib/auth/server";
import { listMessages } from "@/lib/db";
import { signOutAction } from "../auth/actions";

export const metadata: Metadata = { title: "Feed · Chirp" };

export default function FeedPage() {
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-10">
      <Suspense fallback={<p className="deco-label text-center">Loading feed…</p>}>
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
      <header className="mb-10 flex flex-col items-center gap-5">
        <DecoHeading>Chirp</DecoHeading>
        <div className="flex w-full flex-wrap items-center justify-between gap-3 border-y border-gold/40 py-3">
          <Link href="/profile" className="group flex items-center gap-3" title="Edit profile">
            <Avatar name={user.name} src={user.avatarUrl} size="sm" />
            <span className="flex flex-col leading-tight">
              <span className="font-semibold text-cream group-hover:text-gold-light">{user.name}</span>
              <span className="text-[0.65rem] tracking-[0.25em] text-gold uppercase">Edit profile</span>
            </span>
          </Link>
          <form action={signOutAction}>
            <button type="submit" className="deco-btn-outline">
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
