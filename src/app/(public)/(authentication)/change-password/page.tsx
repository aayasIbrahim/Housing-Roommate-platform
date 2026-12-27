import type { Metadata } from "next";

import { AuthGuard } from "@/components/auth";
import ChangePasswordForm from "@/components/form/auth/change-password-form";

export const metadata: Metadata = {
  title: "Change Password",
  description: "Change the password of your NestMate account",
};

export default function ChangePasswordPage() {
  return (
    <AuthGuard>
      <ChangePasswordForm />
    </AuthGuard>
  );
}
