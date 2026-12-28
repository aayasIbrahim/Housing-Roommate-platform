import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { getAdminDashboardOverview } from "@/api";
import type { AdminOverviewQuery } from "@/types";

export const adminDashboardOverviewQueryKey = (query?: AdminOverviewQuery) =>
  ["admin", "dashboard-overview", query ?? {}] as const;

/**
 * GET /admin/dashboard/overview — ADMIN only.
 * Keeps the previous window's data on screen while a new `days` range
 * loads, so switching 7/30/90 never flashes a skeleton.
 */
export function useAdminDashboardOverview(query?: AdminOverviewQuery) {
  return useQuery({
    queryKey: adminDashboardOverviewQueryKey(query),
    queryFn: () => getAdminDashboardOverview(query),
    placeholderData: keepPreviousData,
    staleTime: 60_000,
  });
}
