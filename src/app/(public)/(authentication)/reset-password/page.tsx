import type { Metadata } from "next";
import { Suspense } from "react";

import { GuestOnlyGuard } from "@/components/auth";
import ResetPasswordForm from "@/components/form/auth/reset-password-form";

export const metadata: Metadata = {
  title: "Reset Password",
  description: "Set a new password for your NestMate account",
};

export default function ResetPasswordPage() {
 
  return (
    <GuestOnlyGuard>
      <Suspense fallback={null}>
        <ResetPasswordForm />
      </Suspense>
    </GuestOnlyGuard>
  );
}
