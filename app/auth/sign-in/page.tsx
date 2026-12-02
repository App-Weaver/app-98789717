import type { Metadata } from "next";
import AuthCard from "@/components/AuthCard";
import AuthForm from "@/components/AuthForm";
import { signInAction } from "../actions";

export const metadata: Metadata = { title: "Sign in · Chirp" };

export default function SignInPage() {
  return (
    <AuthCard title="Sign in">
      <AuthForm mode="sign-in" action={signInAction} />
    </AuthCard>
  );
}
