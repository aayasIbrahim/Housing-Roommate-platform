import type { Metadata } from "next";
import { Suspense } from "react";

import { AuthLoading, GuestOnlyGuard } from "@/components/auth";
import LoginForm from "@/components/form/auth/login-form";

export const metadata: Metadata = {
  title: "Login",
  description: "Sign in to your NestMate account",
};

export default function LoginPage() {
  return (
    <GuestOnlyGuard>
      <Suspense fallback={<AuthLoading />}>
        <LoginForm />
      </Suspense>
    </GuestOnlyGuard>
  );
}
