import apiClient from "@/lib/apiClient";
import type {
  ApiResponse,
  AssignReportPayload,
  CreateReportPayload,
  Report,
  ReportListQuery,
  UpdateReportStatusPayload,
} from "@/types";

// Every function mirrors a route in the backend's
// src/app/module/report/report.route.ts (mounted at /api/v1/reports).

function toQuery(query?: ReportListQuery) {
  if (!query) return undefined;
  return Object.fromEntries(
    Object.entries(query).filter(
      ([, value]) => value !== undefined && value !== "",
    ),
  );
}

/**
 * POST /reports — any signed-in user reports a user, a property and/or a
 * booking (at least one target). Admins are notified server-side.
 */
export function createReport(payload: CreateReportPayload) {
  return apiClient<ApiResponse<Report>>("/reports", {
    method: "POST",
    body: payload,
  });
}

/** GET /reports/my — reports filed by the signed-in user (any role). */
export function getMyReports(query?: ReportListQuery) {
  return apiClient<ApiResponse<Report[]>>("/reports/my", {
    query: toQuery(query),
  });
}

/** GET /reports/admin/all — ADMIN moderation queue (status/assignee filters…). */
export function getAllReports(query?: ReportListQuery) {
  return apiClient<ApiResponse<Report[]>>("/reports/admin/all", {
    query: toQuery(query),
  });
}

/** GET /reports/:id — reporter, reported user, assignee, or ADMIN. */
export function getReportById(id: string) {
  return apiClient<ApiResponse<Report>>(`/reports/${id}`);
}

/**
 * PATCH /reports/:id/assign — ADMIN only; assigns an admin assignee
 * (an OPEN report moves to UNDER_REVIEW, a closed one cannot be assigned).
 */
export function assignReport(id: string, payload: AssignReportPayload) {
  return apiClient<ApiResponse<Report>>(`/reports/${id}/assign`, {
    method: "PATCH",
    body: payload,
  });
}

/**
 * PATCH /reports/:id/status — ADMIN only; moves the report to UNDER_REVIEW,
 * RESOLVED (resolution required) or DISMISSED.
 */
export function updateReportStatus(
  id: string,
  payload: UpdateReportStatusPayload,
) {
  return apiClient<ApiResponse<Report>>(`/reports/${id}/status`, {
    method: "PATCH",
    body: payload,
  });
}

/**
 * DELETE /reports/:id — the reporter withdraws their still-open report;
 * an ADMIN can delete any report (audited server-side).
 */
export function deleteReport(id: string) {
  return apiClient<ApiResponse<null>>(`/reports/${id}`, {
    method: "DELETE",
  });
}
