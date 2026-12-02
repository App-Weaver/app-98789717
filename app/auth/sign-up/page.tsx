import type { Metadata } from "next";
import AuthCard from "@/components/AuthCard";
import AuthForm from "@/components/AuthForm";
import { signUpAction } from "../actions";

export const metadata: Metadata = { title: "Sign up · Chirp" };

export default function SignUpPage() {
  return (
    <AuthCard title="Create your account">
      <AuthForm mode="sign-up" action={signUpAction} />
    </AuthCard>
  );
}
