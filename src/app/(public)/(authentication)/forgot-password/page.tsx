import type { Metadata } from "next";

import { GuestOnlyGuard } from "@/components/auth";
import ForgotPasswordForm from "@/components/form/auth/forgot-password-form";

export const metadata: Metadata = {
  title: "Forgot Password",
  description: "Reset your NestMate password via email OTP",
};

export default function ForgotPasswordPage() {
  return (
    <GuestOnlyGuard>
      <ForgotPasswordForm />
    </GuestOnlyGuard>
  );
}
