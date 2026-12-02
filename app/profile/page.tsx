import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import DecoHeading from "@/components/DecoHeading";
import ProfileForm from "@/components/ProfileForm";
import { getCurrentUser } from "@/lib/auth/server";

export const metadata: Metadata = { title: "Edit profile · Chirp" };

export default function ProfilePage() {
  return (
    <main className="mx-auto w-full max-w-md flex-1 px-4 py-12">
      <div className="deco-panel p-10">
        <DecoHeading>Edit profile</DecoHeading>
        <div className="deco-rule my-6 text-xs">◆</div>
        <Suspense fallback={<p className="deco-label text-center">Loading…</p>}>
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
      <p className="mb-6 text-center text-sm tracking-wider text-cream/60">{user.email}</p>
      <ProfileForm key={`${user.name}|${user.avatarUrl}`} name={user.name} avatarUrl={user.avatarUrl} />
    </>
  );
}
