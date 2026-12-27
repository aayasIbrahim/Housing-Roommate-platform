import type { Metadata } from "next";

import { GuestOnlyGuard } from "@/components/auth";
import RegistrationForm from "@/components/form/auth/registration-form";

export const metadata: Metadata = {
  title: "Create Account",
  description: "Create your NestMate account as a room seeker",
};

export default function RegisterPage() {
  return (
    <GuestOnlyGuard>
      <RegistrationForm />
    </GuestOnlyGuard>
  );
}
