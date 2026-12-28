import apiClient from "@/lib/apiClient";
import type {
  AdminDashboardOverview,
  AdminOverviewQuery,
  ApiResponse,
} from "@/types";

// Mirrors the backend's admin module routes
// (src/app/module/admin/admin.route.ts, mounted at /api/v1/admin).

/**
 * GET /admin/dashboard/overview?days=30 — ADMIN only.
 * Aggregate counts, revenue, daily trends and recent activity in one
 * response; `days` (1–90, default 30) controls the trend window.
 */
export function getAdminDashboardOverview(query?: AdminOverviewQuery) {
  return apiClient<ApiResponse<AdminDashboardOverview>>(
    "/admin/dashboard/overview",
    {
      query: query?.days ? { days: query.days } : undefined,
    },
  );
}
