"use client";

import Link from "next/link";
import { useActionState } from "react";
import type { AuthState } from "@/app/auth/actions";

type Props = {
  mode: "sign-in" | "sign-up";
  action: (prev: AuthState, formData: FormData) => Promise<AuthState>;
};

const input = "deco-input";

export default function AuthForm({ mode, action }: Props) {
  const [state, formAction, pending] = useActionState(action, {});
  const isSignUp = mode === "sign-up";

  return (
    <form action={formAction} className="flex flex-col gap-5">
      {isSignUp && (
        <label className="flex flex-col gap-2 deco-label">
          Name
          <input name="name" type="text" required autoComplete="name" className={input} />
        </label>
      )}
      <label className="flex flex-col gap-2 deco-label">
        Email
        <input name="email" type="email" required autoComplete="email" className={input} />
      </label>
      <label className="flex flex-col gap-2 deco-label">
        Password
        <input
          name="password"
          type="password"
          required
          minLength={isSignUp ? 8 : undefined}
          autoComplete={isSignUp ? "new-password" : "current-password"}
          className={input}
        />
      </label>
      {state.error && (
        <p role="alert" className="deco-alert">
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="deco-btn mt-2"
      >
        {pending ? "Please wait…" : isSignUp ? "Create account" : "Sign in"}
      </button>
      <p className="text-center text-sm text-cream/70">
        {isSignUp ? "Already have an account? " : "New here? "}
        <Link href={isSignUp ? "/auth/sign-in" : "/auth/sign-up"} className="deco-link">
          {isSignUp ? "Sign in" : "Create an account"}
        </Link>
      </p>
    </form>
  );
}
