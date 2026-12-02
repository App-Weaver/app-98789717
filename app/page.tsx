import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import DecoHeading from "@/components/DecoHeading";
import { getCurrentUser } from "@/lib/auth/server";

async function RedirectIfSignedIn() {
  const user = await getCurrentUser().catch(() => null);
  if (user) redirect("/feed");
  return null;
}

export default function Home() {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-20">
      <Suspense fallback={null}>
        <RedirectIfSignedIn />
      </Suspense>
      <div className="deco-panel flex w-full max-w-xl flex-col items-center gap-8 px-8 py-14 text-center">
        <p className="deco-label">Est. 2026 · The Public Gazette</p>
        <DecoHeading size="lg">Chirp</DecoHeading>
        <div className="deco-rule w-full text-xs">◆ ◆ ◆</div>
        <p className="max-w-md text-lg leading-relaxed text-cream/80">
          See what everyone is saying. One grand feed with every message from every member.
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <Link href="/auth/sign-up" className="deco-btn">
            Create account
          </Link>
          <Link href="/auth/sign-in" className="deco-btn-outline">
            Sign in
          </Link>
        </div>
      </div>
    </main>
  );
}
