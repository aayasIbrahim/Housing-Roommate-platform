import apiClient from "@/lib/apiClient";
import type {
  AdminAuditLog,
  AdminAuditLogListQuery,
  AdminDashboardOverview,
  AdminOverviewQuery,
  AdminUserListQuery,
  ApiResponse,
  ChangeUserRolePayload,
  ChangeUserStatusPayload,
  MeUser,
  SafeUser,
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

function toQuery<T extends object>(query?: T) {
  if (!query) return undefined;
  return Object.fromEntries(
    Object.entries(query).filter(
      ([, value]) => value !== undefined && value !== "",
    ),
  );
}

/**
 * GET /users/admin/all — ADMIN only; supports ?role=&status=&searchTerm=&page=.
 * Rows use the backend's `userSafeSelect` shape (frontend `SafeUser`).
 */
export function getAdminUsers(query?: AdminUserListQuery) {
  return apiClient<ApiResponse<SafeUser[]>>("/users/admin/all", {
    query: toQuery(query),
  });
}

/**
 * PATCH /users/:id/role — ADMIN only. Audited server-side; granting OWNER
 * here bypasses the owner-application flow, so the UI warns about it.
 */
export function changeUserRole(id: string, payload: ChangeUserRolePayload) {
  return apiClient<ApiResponse<MeUser>>(`/users/${id}/role`, {
    method: "PATCH",
    body: payload,
  });
}

/**
 * GET /admin/audit-logs — ADMIN only; supports
 * ?targetType=&actorId=&targetId=&action=&ipAddress=&searchTerm=&createdFrom=&createdTo=&page=.
 * Audit logs are written system-side by the acting modules (no create here).
 */
export function getAdminAuditLogs(query?: AdminAuditLogListQuery) {
  return apiClient<ApiResponse<AdminAuditLog[]>>("/admin/audit-logs", {
    query: toQuery(query),
  });
}

/** GET /admin/audit-logs/:id — ADMIN only; one audit log with its actor. */
export function getAdminAuditLogById(id: string) {
  return apiClient<ApiResponse<AdminAuditLog>>(`/admin/audit-logs/${id}`);
}

/** PATCH /users/:id/status — ADMIN only; block (BLOCKED) or unblock (ACTIVE). */
export function changeUserStatus(id: string, payload: ChangeUserStatusPayload) {
  return apiClient<ApiResponse<MeUser>>(`/users/${id}/status`, {
    method: "PATCH",
    body: payload,
  });
}
