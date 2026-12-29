"use client";

import {
  Bell,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  MailOpen,
  RotateCcw,
  Search,
  Trash2,
  TriangleAlert,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import { NotificationTypeBadge } from "@/components/modules/notification/notification-type-badge";
import {
  formatNotificationDateTime,
  NOTIFICATION_TYPE_ICONS,
  NOTIFICATION_TYPE_LABELS,
  notificationHref,
} from "@/components/modules/notification/notification.shared";
import {
  inputClassName,
  selectClassName,
  toastError,
} from "@/components/modules/owner-application/owner-application.shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import {
  useDebounce,
  useDeleteNotification,
  useGetMe,
  useMarkAllNotificationsAsRead,
  useMarkNotificationAsRead,
  useNotificationList,
} from "@/hooks";
import { getApiErrorMessage } from "@/lib/api-error";
import { dashboardPathByRole } from "@/routes";
import {
  NotificationType,
  type Notification,
  type NotificationListQuery,
  type NotificationSortBy,
} from "@/types";

const PAGE_LIMIT = 10;

type ReadFilter = "all" | "unread" | "read";

const SORT_OPTIONS: { value: string; label: string }[] = [
  { value: "createdAt:desc", label: "Newest first" },
  { value: "createdAt:asc", label: "Oldest first" },
  { value: "readAt:desc", label: "Recently read" },
  { value: "readAt:asc", label: "Oldest read" },
];

function parseType(value: string | null): NotificationType | undefined {
  return (Object.values(NotificationType) as string[]).includes(value ?? "")
    ? (value as NotificationType)
    : undefined;
}

function parseReadFilter(value: string | null): ReadFilter {
  return value === "unread" || value === "read" ? value : "all";
}

function parsePage(value: string | null): number {
  const page = Number(value);
  return Number.isInteger(page) && page > 0 ? page : 1;
}

function parseSort(value: string | null): {
  sortBy: NotificationSortBy;
  sortOrder: "asc" | "desc";
} {
  const [sortBy, sortOrder] = (value ?? "").split(":");
  const validSortBy: NotificationSortBy[] = ["createdAt", "readAt"];
  return {
    sortBy: validSortBy.includes(sortBy as NotificationSortBy)
      ? (sortBy as NotificationSortBy)
      : "createdAt",
    sortOrder: sortOrder === "asc" ? "asc" : "desc",
  };
}

/**
 * Notifications inbox(es): the signed-in user's own feed (`mode="my"`, used
 * by the seeker/owner/admin dashboards) or every user's notifications
 * (`mode="admin"`, ADMIN only — GET /notifications/admin/all).
 *
 * Filters (type, read state, search, sort, page) live in the URL search
 * params like the admin users screen, so views are shareable. Mark-read /
 * delete are owner-only on the backend, so in admin mode those actions only
 * appear on the admin's own notifications; the recipient is shown instead.
 *
 * Must sit inside a <Suspense> boundary (reads `useSearchParams()`).
 */
export function NotificationsList({ mode = "my" }: { mode?: "my" | "admin" }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { data: meData } = useGetMe();
  const user = meData?.data;
  const dashboardPrefix = user ? dashboardPathByRole[user.role] : undefined;

  const type = parseType(searchParams.get("type"));
  const readFilter = parseReadFilter(searchParams.get("isRead"));
  const searchTerm = searchParams.get("searchTerm") ?? "";
  const page = parsePage(searchParams.get("page"));
  const { sortBy, sortOrder } = parseSort(searchParams.get("sort"));

  const [searchInput, setSearchInput] = useState(searchTerm);
  const [confirmingDeleteId, setConfirmingDeleteId] = useState<string | null>(
    null,
  );

  const query: NotificationListQuery = {
    page,
    limit: PAGE_LIMIT,
    sortBy,
    sortOrder,
    ...(type ? { type } : {}),
    ...(readFilter !== "all" ? { isRead: readFilter === "read" } : {}),
    ...(searchTerm.trim() ? { searchTerm: searchTerm.trim() } : {}),
  };

  const { data, isPending, isError, error, refetch, isFetching } =
    useNotificationList(mode, query);
  const notifications = data?.data ?? [];
  const meta = data?.meta;
  const unreadOnPage = notifications.filter((n) => !n.readAt).length;
  const hasUnread = mode === "my" && unreadOnPage > 0;

  const { mutate: markRead, isPending: isMarkingRead } =
    useMarkNotificationAsRead();
  const { mutate: markAllRead, isPending: isMarkingAllRead } =
    useMarkAllNotificationsAsRead();
  const { mutate: deleteNotification, isPending: isDeleting } =
    useDeleteNotification();
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Latest search params, readable from the debounce effect without making
  // it re-run (and reset its timer) on every URL change.
  const searchParamsRef = useRef(searchParams);
  searchParamsRef.current = searchParams;

  const updateParams = useCallback(
    (updates: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParamsRef.current.toString());
      for (const [key, value] of Object.entries(updates)) {
        if (value === null || value === "") params.delete(key);
        else params.set(key, value);
      }
      const queryString = params.toString();
      router.replace(queryString ? `${pathname}?${queryString}` : pathname, {
        scroll: false,
      });
    },
    [pathname, router],
  );

  // Keep the input in sync when the URL changes from elsewhere (back
  // button, clear-filters button).
  useEffect(() => {
    setSearchInput(searchTerm);
  }, [searchTerm]);

  // Debounce the search box into the URL (and reset to page 1).
  const debouncedSearchInput = useDebounce(searchInput, 400);
  useEffect(() => {
    const trimmed = debouncedSearchInput.trim();
    if (trimmed !== searchTerm.trim()) {
      updateParams({ searchTerm: trimmed || null, page: "1" });
    }
  }, [debouncedSearchInput, searchTerm, updateParams]);

  const hasActiveFilters = Boolean(
    type || readFilter !== "all" || searchTerm.trim(),
  );

  function clearFilters() {
    setSearchInput("");
    updateParams({
      type: null,
      isRead: null,
      searchTerm: null,
      page: "1",
    });
  }

  function handleMarkRead(notification: Notification) {
    if (notification.readAt || isMarkingRead) return;
    markRead(notification.id, {
      onError: (err) =>
        toastError(err, "Failed to mark this notification as read."),
    });
  }

  function handleMarkAllRead() {
    if (isMarkingAllRead) return;
    markAllRead(undefined, {
      onSuccess: () =>
        toast.add({
          title: "All notifications marked as read",
          type: "success",
        }),
      onError: (err) =>
        toastError(err, "Failed to mark all notifications as read."),
    });
  }

  function handleDelete(id: string) {
    if (isDeleting) return;
    setDeletingId(id);
    deleteNotification(id, {
      onSuccess: () => {
        toast.add({ title: "Notification deleted", type: "success" });
        setConfirmingDeleteId(null);
      },
      onError: (err) => toastError(err, "Failed to delete the notification."),
      onSettled: () => setDeletingId(null),
    });
  }

  const isAdmin = mode === "admin";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="inline-flex items-center gap-2 text-sm font-semibold text-[#176b5b]">
            <span className="size-1.5 rounded-full bg-[#3d9a77]" />
            {isAdmin ? "Moderation" : "Inbox"}
          </p>
          <h1 className="mt-2 text-[28px] font-semibold tracking-tight text-[#172a25] sm:text-[34px]">
            Notifications
          </h1>
          <p className="mt-1 max-w-2xl text-[15px] leading-6 text-muted-foreground">
            {isAdmin
              ? "Every notification sent to NestMate users. Use “View details” to jump to what it is about; your own notifications can be marked read or deleted."
              : "Booking, payment, message and account updates for you — newest first. Unread ones are highlighted."}
          </p>
        </div>
        {hasUnread && (
          <Button
            type="button"
            variant="outline"
            disabled={isMarkingAllRead}
            onClick={handleMarkAllRead}
            className="rounded-xl px-4"
          >
            {isMarkingAllRead ? (
              <Spinner />
            ) : (
              <CheckCheck aria-hidden="true" className="size-4" />
            )}
            Mark all as read
          </Button>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-[1fr_170px_170px_180px]">
        <div className="relative">
          <Search
            aria-hidden="true"
            className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#7c8c85]"
          />
          <Input
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search title or body…"
            aria-label="Search notifications"
            className={`${inputClassName} pl-10`}
          />
        </div>
        <select
          value={type ?? ""}
          onChange={(event) =>
            updateParams({ type: event.target.value || null, page: "1" })
          }
          aria-label="Filter by type"
          className={selectClassName}
        >
          <option value="">All types</option>
          {Object.values(NotificationType).map((value) => (
            <option key={value} value={value}>
              {NOTIFICATION_TYPE_LABELS[value]}
            </option>
          ))}
        </select>
        <select
          value={readFilter}
          onChange={(event) =>
            updateParams({
              isRead: event.target.value === "all" ? null : event.target.value,
              page: "1",
            })
          }
          aria-label="Filter by read state"
          className={selectClassName}
        >
          <option value="all">All notifications</option>
          <option value="unread">Unread only</option>
          <option value="read">Read only</option>
        </select>
        <select
          value={`${sortBy}:${sortOrder}`}
          onChange={(event) =>
            updateParams({ sort: event.target.value, page: "1" })
          }
          aria-label="Sort notifications"
          className={selectClassName}
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {hasActiveFilters && (
        <button
          type="button"
          onClick={clearFilters}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#176b5b] hover:text-[#104c40] hover:underline"
        >
          <RotateCcw aria-hidden="true" className="size-3.5" />
          Clear filters
        </button>
      )}

      {isPending ? (
        <NotificationsListSkeleton />
      ) : isError ? (
        <section className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
          <TriangleAlert
            aria-hidden="true"
            className="mx-auto size-8 text-red-500"
          />
          <h2 className="mt-3 text-base font-semibold text-red-800">
            Failed to load notifications
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-red-700">
            {getApiErrorMessage(error, "Failed to load notifications.")}
          </p>
          <Button
            type="button"
            variant="outline"
            onClick={() => void refetch()}
            className="mt-4 rounded-xl border-red-300 bg-white px-5 text-red-700 hover:bg-red-100"
          >
            Retry
          </Button>
        </section>
      ) : notifications.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#cfe0d6] bg-white p-8 text-center">
          <Bell aria-hidden="true" className="mx-auto size-8 text-[#9db8ab]" />
          <p className="mt-3 text-sm font-medium text-[#263b35]">
            {hasActiveFilters
              ? "No notifications match these filters."
              : "You're all caught up — no notifications yet."}
          </p>
          <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
            {hasActiveFilters
              ? "Try a different search term, type or read state."
              : "Booking decisions, payments, messages and account updates will show up here."}
          </p>
          {hasActiveFilters && (
            <Button
              type="button"
              variant="outline"
              onClick={clearFilters}
              className="mt-4 rounded-xl px-4"
            >
              <RotateCcw aria-hidden="true" className="size-4" />
              Clear filters
            </Button>
          )}
        </div>
      ) : (
        <>
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {meta
              ? `${meta.total} notification${meta.total === 1 ? "" : "s"}${unreadOnPage > 0 ? ` · ${unreadOnPage} unread on this page` : ""}`
              : ""}
            {isFetching ? " · Updating…" : ""}
          </p>

          <ul className="space-y-3">
            {notifications.map((notification) => {
              const Icon = NOTIFICATION_TYPE_ICONS[notification.type];
              const isOwn = user ? notification.userId === user.id : false;
              const isUnread = !notification.readAt;
              const href =
                dashboardPrefix && user
                  ? notificationHref(notification, dashboardPrefix, user.role)
                  : null;
              const recipient = notification.user;
              const recipientName = recipient
                ? [recipient.firstName, recipient.lastName]
                    .filter(Boolean)
                    .join(" ")
                : "";

              return (
                <li
                  key={notification.id}
                  className={`rounded-2xl border bg-white p-5 shadow-sm shadow-[#153b2f]/5 ${
                    isUnread
                      ? "border-[#bcd9c9] ring-1 ring-[#d9eee1]"
                      : "border-[#dce5df]"
                  }`}
                >
                  <div className="flex flex-wrap items-start gap-4">
                    <span
                      className={`flex size-11 shrink-0 items-center justify-center rounded-full ${
                        isUnread
                          ? "bg-[#176b5b] text-white"
                          : "bg-[#e6f2ed] text-[#176b5b]"
                      }`}
                    >
                      <Icon aria-hidden="true" className="size-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-sm font-semibold text-[#172a25]">
                          {notification.title}
                        </h2>
                        {isUnread && (
                          <span className="size-2 shrink-0 rounded-full bg-[#176b5b]">
                            <span className="sr-only">(unread)</span>
                          </span>
                        )}
                        <NotificationTypeBadge type={notification.type} />
                      </div>
                      <p className="mt-1 text-sm leading-6 text-[#40554d]">
                        {notification.body}
                      </p>
                      <p className="mt-2 text-xs text-muted-foreground">
                        {formatNotificationDateTime(notification.createdAt)}
                        {notification.readAt
                          ? ` · Read ${formatNotificationDateTime(notification.readAt)}`
                          : " · Unread"}
                        {isAdmin && recipient
                          ? ` · To ${recipientName || recipient.email} (${recipient.email})`
                          : ""}
                      </p>

                      {confirmingDeleteId === notification.id ? (
                        <div className="mt-3 flex flex-wrap items-center gap-3">
                          <p className="text-sm text-[#263b35]">
                            Delete this notification? This can&apos;t be undone.
                          </p>
                          <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            disabled={deletingId === notification.id}
                            onClick={() => handleDelete(notification.id)}
                            className="rounded-lg px-3"
                          >
                            {deletingId === notification.id ? (
                              <Spinner />
                            ) : null}
                            Yes, delete
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={deletingId === notification.id}
                            onClick={() => setConfirmingDeleteId(null)}
                            className="rounded-lg px-3"
                          >
                            Keep it
                          </Button>
                        </div>
                      ) : (
                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          {isOwn && isUnread && (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              disabled={isMarkingRead}
                              onClick={() => handleMarkRead(notification)}
                              className="rounded-lg px-3"
                            >
                              <MailOpen aria-hidden="true" className="size-4" />
                              Mark as read
                            </Button>
                          )}
                          {href && (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                if (isOwn) handleMarkRead(notification);
                              }}
                              className="rounded-lg px-3"
                              render={<Link href={href} />}
                            >
                              View details
                            </Button>
                          )}
                          {isOwn && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() =>
                                setConfirmingDeleteId(notification.id)
                              }
                              className="rounded-lg px-3 text-red-600 hover:bg-red-50 hover:text-red-700"
                            >
                              <Trash2 aria-hidden="true" className="size-4" />
                              Delete
                            </Button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          {meta && meta.totalPages > 1 && (
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                Page {meta.page} of {meta.totalPages} ({meta.total} total)
              </p>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={meta.page <= 1}
                  onClick={() => updateParams({ page: String(meta.page - 1) })}
                  className="rounded-lg px-3"
                >
                  <ChevronLeft aria-hidden="true" className="size-4" />
                  Prev
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={meta.page >= meta.totalPages}
                  onClick={() => updateParams({ page: String(meta.page + 1) })}
                  className="rounded-lg px-3"
                >
                  Next
                  <ChevronRight aria-hidden="true" className="size-4" />
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function NotificationsListSkeleton() {
  return (
    <div className="space-y-3" aria-busy="true">
      <span className="sr-only">Loading notifications…</span>
      {["a", "b", "c", "d", "e"].map((key) => (
        <Skeleton key={key} className="h-[104px] rounded-2xl" />
      ))}
    </div>
  );
}

/** Page-level fallback while `useSearchParams` resolves (see page.tsx). */
export function NotificationsSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true">
      <span className="sr-only">Loading notifications…</span>
      <div className="space-y-3">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-9 w-48" />
        <Skeleton className="h-5 w-96 max-w-full" />
      </div>
      <Skeleton className="h-12 rounded-xl" />
      <NotificationsListSkeleton />
    </div>
  );
}
