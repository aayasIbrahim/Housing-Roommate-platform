import type { DashboardNavSection } from "@/components/dashboard/dashboard-sidebar";
import { adminRoutes, ownerRoutes, seekerRoutes } from "@/routes";
import { Role } from "@/types";

/** Role -> sidebar sections (from `@/routes`), used by shell/header/overview. */
export const dashboardRoutesByRole: Record<Role, DashboardNavSection[]> = {
  [Role.ADMIN]: adminRoutes,
  [Role.SEEKER]: seekerRoutes,
  [Role.OWNER]: ownerRoutes,
};
