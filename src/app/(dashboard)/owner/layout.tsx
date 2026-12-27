import type { ReactNode } from "react";

import { RoleGuard } from "@/components/auth";
import { DashboardShell } from "@/components/dashboard";
import { Role } from "@/types";

export default function OwnerLayout({ children }: { children: ReactNode }) {
  return (
    <RoleGuard allowedRoles={Role.OWNER}>
      <DashboardShell role={Role.OWNER}>{children}</DashboardShell>
    </RoleGuard>
  );
}
