import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";

import {
  assignReport,
  createReport,
  deleteReport,
  getAllReports,
  getMyReports,
  getReportById,
  updateReportStatus,
} from "@/api";
import type {
  AssignReportPayload,
  CreateReportPayload,
  ReportListQuery,
  UpdateReportStatusPayload,
} from "@/types";

export const myReportsQueryKey = (query?: ReportListQuery) =>
  ["reports", "my", query ?? {}] as const;

export const allReportsQueryKey = (query?: ReportListQuery) =>
  ["reports", "admin-all", query ?? {}] as const;

export const reportQueryKey = (id: string) =>
  ["reports", "detail", id] as const;

function invalidateReports(queryClient: QueryClient, id?: string) {
  // One prefix covers the my/admin lists and every detail.
  void queryClient.invalidateQueries({ queryKey: ["reports"] });
  if (id) {
    void queryClient.invalidateQueries({ queryKey: reportQueryKey(id) });
  }
}

/** POST /reports — file a report against a user/property/booking target. */
export function useCreateReport() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateReportPayload) => createReport(payload),
    onSuccess: () => invalidateReports(queryClient),
  });
}

/** GET /reports/my — reports filed by the signed-in user. */
export function useMyReports(query?: ReportListQuery) {
  return useQuery({
    queryKey: myReportsQueryKey(query),
    queryFn: () => getMyReports(query),
    placeholderData: (previous) => previous,
  });
}

/** GET /reports/admin/all — ADMIN moderation queue. */
export function useAllReports(query?: ReportListQuery) {
  return useQuery({
    queryKey: allReportsQueryKey(query),
    queryFn: () => getAllReports(query),
    placeholderData: (previous) => previous,
  });
}

/**
 * List hook for the report screens: `mode="my"` reads the signed-in user's
 * filed reports, `mode="admin"` reads the moderation queue (ADMIN only).
 * One unconditional `useQuery` whose key/fetcher follow the mode, so
 * callers don't pick between two hooks.
 */
export function useReportList(mode: "my" | "admin", query?: ReportListQuery) {
  return useQuery({
    queryKey:
      mode === "admin" ? allReportsQueryKey(query) : myReportsQueryKey(query),
    queryFn: () =>
      mode === "admin" ? getAllReports(query) : getMyReports(query),
    placeholderData: (previous) => previous,
  });
}

/** GET /reports/:id — reporter/reported user/assignee or ADMIN; disabled without an id. */
export function useReport(id?: string) {
  return useQuery({
    queryKey: reportQueryKey(id ?? ""),
    queryFn: () => getReportById(id as string),
    enabled: Boolean(id),
  });
}

/** PATCH /reports/:id/assign — ADMIN only; refreshes lists and detail. */
export function useAssignReport() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: AssignReportPayload;
    }) => assignReport(id, payload),
    onSuccess: (_data, { id }) => invalidateReports(queryClient, id),
  });
}

/** PATCH /reports/:id/status — ADMIN only; refreshes lists and detail. */
export function useUpdateReportStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateReportStatusPayload;
    }) => updateReportStatus(id, payload),
    onSuccess: (_data, { id }) => invalidateReports(queryClient, id),
  });
}

/** DELETE /reports/:id — reporter withdraws / ADMIN deletes; refreshes lists. */
export function useDeleteReport() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteReport(id),
    onSuccess: (_data, id) => invalidateReports(queryClient, id),
  });
}
