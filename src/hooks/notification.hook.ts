import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";

import {
  deleteNotification,
  getAllNotifications,
  getMyNotifications,
  getNotificationById,
  getUnreadNotificationCount,
  markAllNotificationsAsRead,
  markNotificationAsRead,
} from "@/api";
import type { NotificationListQuery } from "@/types";

export const myNotificationsQueryKey = (query?: NotificationListQuery) =>
  ["notifications", "my", query ?? {}] as const;

export const allNotificationsQueryKey = (query?: NotificationListQuery) =>
  ["notifications", "admin-all", query ?? {}] as const;

export const notificationQueryKey = (id: string) =>
  ["notifications", "detail", id] as const;

export const unreadNotificationCountQueryKey = [
  "notifications",
  "unread-count",
] as const;

function invalidateNotifications(queryClient: QueryClient, id?: string) {
  // One prefix covers the my/admin lists, the unread badge and any detail.
  void queryClient.invalidateQueries({ queryKey: ["notifications"] });
  if (id) {
    void queryClient.invalidateQueries({
      queryKey: notificationQueryKey(id),
    });
  }
}

/** GET /notifications/my — the signed-in user's own notifications. */
export function useMyNotifications(query?: NotificationListQuery) {
  return useQuery({
    queryKey: myNotificationsQueryKey(query),
    queryFn: () => getMyNotifications(query),
    placeholderData: (previous) => previous,
  });
}

/** GET /notifications/admin/all — ADMIN only; every user's notifications. */
export function useAllNotifications(query?: NotificationListQuery) {
  return useQuery({
    queryKey: allNotificationsQueryKey(query),
    queryFn: () => getAllNotifications(query),
    placeholderData: (previous) => previous,
  });
}

/**
 * List hook for the notifications screens: `mode="my"` reads the signed-in
 * user's inbox (any role), `mode="admin"` reads every user's notifications
 * (ADMIN only). One unconditional `useQuery` whose key/fetcher follow the
 * mode, so callers don't pick between two hooks.
 */
export function useNotificationList(
  mode: "my" | "admin",
  query?: NotificationListQuery,
) {
  return useQuery({
    queryKey:
      mode === "admin"
        ? allNotificationsQueryKey(query)
        : myNotificationsQueryKey(query),
    queryFn: () =>
      mode === "admin" ? getAllNotifications(query) : getMyNotifications(query),
    placeholderData: (previous) => previous,
  });
}

/** GET /notifications/:id — owner or ADMIN; disabled without an id. */
export function useNotification(id?: string) {
  return useQuery({
    queryKey: notificationQueryKey(id ?? ""),
    queryFn: () => getNotificationById(id as string),
    enabled: Boolean(id),
  });
}

/**
 * GET /notifications/my/unread-count — backs the header bell badge, so it
 * polls quietly in the background (new notifications arrive from other
 * modules without a page reload).
 */
export function useUnreadNotificationCount() {
  return useQuery({
    queryKey: unreadNotificationCountQueryKey,
    queryFn: getUnreadNotificationCount,
    refetchInterval: 30_000,
    staleTime: 30_000,
  });
}

/** PATCH /notifications/:id/read — refreshes lists, badge and detail. */
export function useMarkNotificationAsRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => markNotificationAsRead(id),
    onSuccess: (_data, id) => invalidateNotifications(queryClient, id),
  });
}

/** PATCH /notifications/my/read-all — refreshes lists, badge and details. */
export function useMarkAllNotificationsAsRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: markAllNotificationsAsRead,
    onSuccess: () => invalidateNotifications(queryClient),
  });
}

/** DELETE /notifications/:id — refreshes lists, badge and detail. */
export function useDeleteNotification() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteNotification(id),
    onSuccess: (_data, id) => invalidateNotifications(queryClient, id),
  });
}
