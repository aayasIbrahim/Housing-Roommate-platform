import type { ReactNode } from "react";

import { RoleGuard } from "@/components/auth";
import { DashboardShell } from "@/components/dashboard";
import { Role } from "@/types";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <RoleGuard allowedRoles={Role.ADMIN}>
      <DashboardShell role={Role.ADMIN}>{children}</DashboardShell>
    </RoleGuard>
  );
}
