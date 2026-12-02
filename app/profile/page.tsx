import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import ProfileForm from "@/components/ProfileForm";
import { getCurrentUser } from "@/lib/auth/server";

export const metadata: Metadata = { title: "Edit profile · Chirp" };

export default function ProfilePage() {
  return (
    <main className="mx-auto w-full max-w-md flex-1 px-4 py-12">
      <div className="rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
        <h1 className="mb-6 text-2xl font-bold">Edit profile</h1>
        <Suspense fallback={<p className="text-zinc-500">Loading…</p>}>
          <ProfileEditor />
        </Suspense>
      </div>
    </main>
  );
}

async function ProfileEditor() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/sign-in");
  return (
    <>
      <p className="mb-6 text-sm text-zinc-500">{user.email}</p>
      <ProfileForm key={`${user.name}|${user.avatarUrl}`} name={user.name} avatarUrl={user.avatarUrl} />
    </>
  );
}
