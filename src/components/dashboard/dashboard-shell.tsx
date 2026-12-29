"use client";

import type { ReactNode } from "react";

import { AuthLoading } from "@/components/auth";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { dashboardRoutesByRole } from "@/components/dashboard/dashboard-routesbyrole";
import { DashboardSidebar } from "@/components/dashboard/dashboard-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { useGetMe } from "@/hooks";
import { dashboardPathByRole } from "@/routes";
import type { Role } from "@/types";


interface DashboardShellProps {
  children: ReactNode;
  /**
   * Force a role's sidebar (e.g. from an `/admin` layout). Defaults to
   * the signed-in user's own role from `useGetMe` — pass it only when
   * the layout already guards the role with `<RoleGuard />`.
   */
  role?: Role;
}

/**
 * Dashboard shell built on the shadcn `SidebarProvider`: inset sidebar
 * (collapsible to icons on desktop, sheet drawer on mobile) plus a
 * header and scrolling content area. Renders the sections for the
 * current role from `@/routes` and the signed-in user from `useGetMe`.
 *
 * Use it inside a role layout that is already protected, e.g.:
 * ```tsx
 * <RoleGuard allowedRoles={Role.SEEKER}>
 *   <DashboardShell>{children}</DashboardShell>
 * </RoleGuard>
 * ```
 * (The shell itself does not redirect guests or wrong roles.)
 */
export function DashboardShell({ children, role }: DashboardShellProps) {
  const { data, isPending } = useGetMe();

  const user = data?.data;

  if (isPending) return <AuthLoading fullScreen />;
  if (!user) return <AuthLoading fullScreen label="Redirecting…" />;

  const activeRole = role ?? user.role;

  return (
    <SidebarProvider>
      <DashboardSidebar
        sections={dashboardRoutesByRole[activeRole]}
        role={activeRole}
        user={user}
        homeUrl={dashboardPathByRole[activeRole]}
      />
      <SidebarInset className="bg-[#eef4ef]">
        <DashboardHeader user={user} role={activeRole} />
        <main className="flex flex-1 flex-col gap-4 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}

export default DashboardShell;
