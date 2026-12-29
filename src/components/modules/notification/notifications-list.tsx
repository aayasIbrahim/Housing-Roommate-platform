"use client";

import { Bell, CheckCheck, MailOpen, RotateCcw, Trash2 } from "lucide-react";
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
import { toastError } from "@/components/modules/owner-application/owner-application.shared";
import {
  ClearFiltersButton,
  EmptyState,
  FilterSelect,
  InlineConfirm,
  ListErrorState,
  PageHeader,
  Pagination,
  SearchInput,
} from "@/components/shared";
import { Button } from "@/components/ui/button";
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
      <PageHeader
        eyebrow={isAdmin ? "Moderation" : "Inbox"}
        title="Notifications"
        description={
          isAdmin
            ? "Every notification sent to NestMate users. Use “View details” to jump to what it is about; your own notifications can be marked read or deleted."
            : "Booking, payment, message and account updates for you — newest first. Unread ones are highlighted."
        }
        action={
          hasUnread ? (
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
          ) : undefined
        }
      />

      <div className="grid gap-3 sm:grid-cols-[1fr_170px_170px_180px]">
        <SearchInput
          value={searchInput}
          onChange={setSearchInput}
          placeholder="Search title or body…"
          ariaLabel="Search notifications"
        />
        <FilterSelect
          value={type ?? ""}
          onChange={(value) => updateParams({ type: value || null, page: "1" })}
          ariaLabel="Filter by type"
        >
          <option value="">All types</option>
          {Object.values(NotificationType).map((value) => (
            <option key={value} value={value}>
              {NOTIFICATION_TYPE_LABELS[value]}
            </option>
          ))}
        </FilterSelect>
        <FilterSelect
          value={readFilter}
          onChange={(value) =>
            updateParams({ isRead: value === "all" ? null : value, page: "1" })
          }
          ariaLabel="Filter by read state"
        >
          <option value="all">All notifications</option>
          <option value="unread">Unread only</option>
          <option value="read">Read only</option>
        </FilterSelect>
        <FilterSelect
          value={`${sortBy}:${sortOrder}`}
          onChange={(value) => updateParams({ sort: value, page: "1" })}
          ariaLabel="Sort notifications"
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </FilterSelect>
      </div>

      {hasActiveFilters && <ClearFiltersButton onClick={clearFilters} />}

      {isPending ? (
        <NotificationsListSkeleton />
      ) : isError ? (
        <ListErrorState
          title="Failed to load notifications"
          message={getApiErrorMessage(error, "Failed to load notifications.")}
          onRetry={() => void refetch()}
        />
      ) : notifications.length === 0 ? (
        <EmptyState
          icon={
            <Bell
              aria-hidden="true"
              className="mx-auto size-8 text-[#9db8ab]"
            />
          }
          title={
            hasActiveFilters
              ? "No notifications match these filters."
              : "You're all caught up — no notifications yet."
          }
          description={
            hasActiveFilters
              ? "Try a different search term, type or read state."
              : "Booking decisions, payments, messages and account updates will show up here."
          }
          action={
            hasActiveFilters ? (
              <Button
                type="button"
                variant="outline"
                onClick={clearFilters}
                className="mt-4 rounded-xl px-4"
              >
                <RotateCcw aria-hidden="true" className="size-4" />
                Clear filters
              </Button>
            ) : undefined
          }
        />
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
                        <div className="mt-3">
                          <InlineConfirm
                            message="Delete this notification? This can't be undone."
                            confirmLabel="Yes, delete"
                            busy={deletingId === notification.id}
                            onConfirm={() => handleDelete(notification.id)}
                            onCancel={() => setConfirmingDeleteId(null)}
                          />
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

          {meta && (
            <Pagination
              page={meta.page}
              totalPages={meta.totalPages}
              total={meta.total}
              onPageChange={(nextPage) =>
                updateParams({ page: String(nextPage) })
              }
            />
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
