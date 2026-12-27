import type { Metadata } from "next";
import { Suspense } from "react";

import { GuestOnlyGuard } from "@/components/auth";
import VerifyEmailForm from "@/components/form/auth/verify-email-form";

export const metadata: Metadata = {
  title: "Verify Email",
  description: "Verify your NestMate account email with the OTP we sent",
};

export default function VerifyEmailPage() {
  // VerifyEmailForm reads ?email= via useSearchParams, which needs Suspense.
  return (
    <GuestOnlyGuard>
      <Suspense fallback={null}>
        <VerifyEmailForm />
      </Suspense>
    </GuestOnlyGuard>
  );
}
