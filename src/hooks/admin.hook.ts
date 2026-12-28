import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  useSuspenseQuery,
  type QueryClient,
} from "@tanstack/react-query";

import {
  changeUserRole,
  changeUserStatus,
  getAdminDashboardOverview,
  getAdminUsers,
} from "@/api";
import type {
  AdminOverviewQuery,
  AdminUserListQuery,
  ChangeUserRolePayload,
  ChangeUserStatusPayload,
} from "@/types";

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

export const adminUsersQueryKey = (query?: AdminUserListQuery) =>
  ["admin", "users", query ?? {}] as const;

/**
 * GET /users/admin/all — ADMIN only.
 *
 * Suspense variant on purpose: the component throws a promise to the
 * nearest <Suspense> boundary while loading (and errors to the nearest
 * error boundary), so callers must wrap it in both. Filter changes suspend
 * only the table area if the boundary is placed around the table.
 */
export function useAdminUsers(query?: AdminUserListQuery) {
  return useSuspenseQuery({
    queryKey: adminUsersQueryKey(query),
    queryFn: () => getAdminUsers(query),
  });
}

function invalidateAdminUsers(queryClient: QueryClient) {
  void queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
}

/** PATCH /users/:id/role — ADMIN only; refreshes every admin users list. */
export function useChangeUserRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: ChangeUserRolePayload;
    }) => changeUserRole(id, payload),
    onSuccess: () => invalidateAdminUsers(queryClient),
  });
}

/** PATCH /users/:id/status — ADMIN only; block/unblock refreshes the lists. */
export function useChangeUserStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: ChangeUserStatusPayload;
    }) => changeUserStatus(id, payload),
    onSuccess: () => invalidateAdminUsers(queryClient),
  });
}
