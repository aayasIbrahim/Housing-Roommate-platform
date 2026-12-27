import type { ReactNode } from "react";

import { RoleGuard } from "@/components/auth";
import { DashboardShell } from "@/components/dashboard";
import { Role } from "@/types";

export default function SeekerLayout({ children }: { children: ReactNode }) {
  return (
    <RoleGuard allowedRoles={Role.SEEKER}>
      <DashboardShell role={Role.SEEKER}>{children}</DashboardShell>
    </RoleGuard>
  );
}
