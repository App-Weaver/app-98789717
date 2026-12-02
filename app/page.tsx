import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getCurrentUser } from "@/lib/auth/server";

async function RedirectIfSignedIn() {
  const user = await getCurrentUser().catch(() => null);
  if (user) redirect("/feed");
  return null;
}

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 px-4 py-16 text-center">
      <Suspense fallback={null}>
        <RedirectIfSignedIn />
      </Suspense>
      <h1 className="text-5xl font-extrabold tracking-tight">Chirp</h1>
      <p className="max-w-md text-lg text-zinc-600 dark:text-zinc-400">
        See what everyone is saying. One public feed with every message from every user.
      </p>
      <div className="flex gap-3">
        <Link href="/auth/sign-up" className="rounded-full bg-sky-600 px-6 py-2 font-semibold text-white hover:bg-sky-700">
          Create account
        </Link>
        <Link href="/auth/sign-in" className="rounded-full border border-zinc-300 px-6 py-2 font-semibold hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-900">
          Sign in
        </Link>
      </div>
    </main>
  );
}
