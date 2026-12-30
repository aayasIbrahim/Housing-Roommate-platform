"use client";

import { MessageSquare, RotateCcw } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import {
  conversationHref,
  formatRelativeTime,
  getConversationUserInitials,
  getConversationUserName,
  getCounterpart,
} from "@/components/modules/conversation/conversation.shared";
import { formatRentAmount } from "@/components/modules/property/property.shared";
import {
  ClearFiltersButton,
  EmptyState,
  FilterSelect,
  ListErrorState,
  PageHeader,
  Pagination,
  SearchInput,
} from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useConversationList, useDebounce, useGetMe } from "@/hooks";
import { getApiErrorMessage } from "@/lib/api-error";
import { dashboardPathByRole } from "@/routes";
import type {
  Conversation,
  ConversationListQuery,
  ConversationSortBy,
} from "@/types";

const PAGE_LIMIT = 10;

type AsFilter = "all" | "SEEKER" | "OWNER";

const SORT_OPTIONS: { value: string; label: string }[] = [
  { value: "updatedAt:desc", label: "Recently active" },
  { value: "updatedAt:asc", label: "Least recently active" },
  { value: "createdAt:desc", label: "Newest conversations" },
  { value: "createdAt:asc", label: "Oldest conversations" },
];

function parseAs(value: string | null): AsFilter {
  return value === "SEEKER" || value === "OWNER" ? value : "all";
}

function parseUnread(value: string | null): boolean {
  return value === "true";
}

function parsePage(value: string | null): number {
  const page = Number(value);
  return Number.isInteger(page) && page > 0 ? page : 1;
}

function parseSort(value: string | null): {
  sortBy: ConversationSortBy;
  sortOrder: "asc" | "desc";
} {
  const [sortBy, sortOrder] = (value ?? "").split(":");
  const validSortBy: ConversationSortBy[] = ["createdAt", "updatedAt"];
  return {
    sortBy: validSortBy.includes(sortBy as ConversationSortBy)
      ? (sortBy as ConversationSortBy)
      : "updatedAt",
    sortOrder: sortOrder === "asc" ? "asc" : "desc",
  };
}

/** Small round avatar: profile image when set, green initials otherwise. */
export function ConversationAvatar({
  user,
  size = "size-11",
}: {
  user: Conversation["seeker"];
  size?: string;
}) {
  if (user.imageUrl) {
    return (
      <img
        src={user.imageUrl}
        alt=""
        className={`${size} shrink-0 rounded-full object-cover`}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className={`flex ${size} shrink-0 items-center justify-center rounded-full bg-[#176b5b] text-sm font-semibold text-white`}
    >
      {getConversationUserInitials(user)}
    </span>
  );
}

/**
 * Conversation inbox(es): the signed-in user's threads (`mode="my"`, used by
 * the seeker/owner dashboards — GET /conversations/my) or every conversation
 * on the platform (`mode="admin"`, ADMIN only — GET /conversations/admin/all,
 * opened read-only).
 *
 * Filters (search, unread, as-role, sort, page) live in the URL search params
 * like the notifications screen, so views are shareable. Each row shows the
 * other party, the property, the last message and its unread count.
 *
 * Must sit inside a <Suspense> boundary (reads `useSearchParams()`).
 */
export function ConversationsList({ mode = "my" }: { mode?: "my" | "admin" }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { data: meData } = useGetMe();
  const user = meData?.data;
  const dashboardPrefix = user ? dashboardPathByRole[user.role] : undefined;
  const isAdmin = mode === "admin";

  const searchTerm = searchParams.get("searchTerm") ?? "";
  const unreadOnly = parseUnread(searchParams.get("unread"));
  const asFilter = parseAs(searchParams.get("as"));
  const page = parsePage(searchParams.get("page"));
  const { sortBy, sortOrder } = parseSort(searchParams.get("sort"));

  const [searchInput, setSearchInput] = useState(searchTerm);

  const query: ConversationListQuery = {
    page,
    limit: PAGE_LIMIT,
    sortBy,
    sortOrder,
    ...(searchTerm.trim() ? { searchTerm: searchTerm.trim() } : {}),
    ...(!isAdmin && unreadOnly ? { unread: true } : {}),
    ...(!isAdmin && asFilter !== "all" ? { as: asFilter } : {}),
  };

  const { data, isPending, isError, error, refetch, isFetching } =
    useConversationList(mode, query);
  const conversations = data?.data ?? [];
  const meta = data?.meta;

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
    searchTerm.trim() || (!isAdmin && (unreadOnly || asFilter !== "all")),
  );

  function clearFilters() {
    setSearchInput("");
    updateParams({ searchTerm: null, unread: null, as: null, page: "1" });
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={isAdmin ? "Moderation" : "Communication"}
        title="Messages"
        description={
          isAdmin
            ? "Every conversation between seekers and owners. Open one to read it — admins can view threads but not take part."
            : "Your conversations with seekers and owners about properties — most recently active first. Unread messages are badged."
        }
      />

      <div
        className={`grid gap-3 ${
          isAdmin
            ? "sm:grid-cols-[1fr_200px]"
            : "sm:grid-cols-[1fr_170px_170px_200px]"
        }`}
      >
        <SearchInput
          value={searchInput}
          onChange={setSearchInput}
          placeholder="Search property, person or message…"
          ariaLabel="Search conversations"
        />
        {!isAdmin && (
          <>
            <FilterSelect
              value={unreadOnly ? "true" : ""}
              onChange={(value) =>
                updateParams({ unread: value || null, page: "1" })
              }
              ariaLabel="Filter by read state"
            >
              <option value="">All conversations</option>
              <option value="true">Unread only</option>
            </FilterSelect>
            <FilterSelect
              value={asFilter === "all" ? "" : asFilter}
              onChange={(value) =>
                updateParams({ as: value || null, page: "1" })
              }
              ariaLabel="Filter by your role in the conversation"
            >
              <option value="">As seeker or owner</option>
              <option value="SEEKER">As seeker</option>
              <option value="OWNER">As owner</option>
            </FilterSelect>
          </>
        )}
        <FilterSelect
          value={`${sortBy}:${sortOrder}`}
          onChange={(value) => updateParams({ sort: value, page: "1" })}
          ariaLabel="Sort conversations"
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
        <ConversationsListSkeleton />
      ) : isError ? (
        <ListErrorState
          title="Failed to load conversations"
          message={getApiErrorMessage(error, "Failed to load conversations.")}
          onRetry={() => void refetch()}
        />
      ) : conversations.length === 0 ? (
        <EmptyState
          icon={
            <MessageSquare
              aria-hidden="true"
              className="mx-auto size-8 text-[#9db8ab]"
            />
          }
          title={
            hasActiveFilters
              ? "No conversations match these filters."
              : "No conversations yet."
          }
          description={
            hasActiveFilters
              ? "Try a different search term or clear the filters."
              : isAdmin
                ? "Seekers and owners have not started any conversation yet."
                : "When you message an owner (or a seeker messages you) about a property, the thread will show up here."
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
              ? `${meta.total} conversation${meta.total === 1 ? "" : "s"}`
              : ""}
            {isFetching ? " · Updating…" : ""}
          </p>

          <ul className="space-y-3">
            {conversations.map((conversation) => {
              const counterpart = getCounterpart(conversation, user?.id);
              const href =
                dashboardPrefix && user
                  ? conversationHref(conversation, dashboardPrefix, user.role)
                  : null;
              const lastMessage = conversation.lastMessage;
              const image = conversation.property.images[0];
              const isOwnLastMessage =
                lastMessage && user ? lastMessage.senderId === user.id : false;
              const hasUnread = conversation.unreadCount > 0;

              const row = (
                <>
                  {isAdmin ? (
                    <span
                      aria-hidden="true"
                      className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#e6f2ed] text-[#176b5b]"
                    >
                      <MessageSquare className="size-5" />
                    </span>
                  ) : (
                    <ConversationAvatar user={counterpart} />
                  )}
                  {image?.url && (
                    <img
                      src={image.url}
                      alt=""
                      className="hidden size-11 shrink-0 rounded-xl object-cover sm:block"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-sm font-semibold text-[#172a25]">
                        {isAdmin
                          ? `${getConversationUserName(conversation.seeker)} ↔ ${getConversationUserName(conversation.owner)}`
                          : getConversationUserName(counterpart) ||
                            counterpart.email}
                      </h2>
                      {hasUnread && !isAdmin && (
                        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#176b5b] px-1 text-[10px] font-bold text-white">
                          {conversation.unreadCount > 9
                            ? "9+"
                            : conversation.unreadCount}
                          <span className="sr-only"> unread messages</span>
                        </span>
                      )}
                      <span className="text-xs text-muted-foreground">
                        {formatRelativeTime(
                          lastMessage?.createdAt ?? conversation.updatedAt,
                        )}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-sm text-[#40554d]">
                      {conversation.property.title} ·{" "}
                      {conversation.property.city} ·{" "}
                      {formatRentAmount(
                        conversation.property.rentAmount,
                        conversation.property.currency,
                      )}
                    </p>
                    <p
                      className={`mt-1 truncate text-sm ${
                        hasUnread && !isAdmin
                          ? "font-medium text-[#263b35]"
                          : "text-[#6b7f76]"
                      }`}
                    >
                      {lastMessage
                        ? `${isOwnLastMessage ? "You: " : ""}${lastMessage.body}`
                        : "No messages yet — say hello 👋"}
                    </p>
                    {isAdmin && (
                      <p className="mt-1 text-xs text-muted-foreground">
                        Seeker: {conversation.seeker.email} · Owner:{" "}
                        {conversation.owner.email}
                        {hasUnread
                          ? ` · ${conversation.unreadCount} unread`
                          : ""}
                      </p>
                    )}
                  </div>
                </>
              );

              const className = `flex items-start gap-4 rounded-2xl border bg-white p-5 shadow-sm shadow-[#153b2f]/5 transition-colors ${
                hasUnread && !isAdmin
                  ? "border-[#bcd9c9] ring-1 ring-[#d9eee1]"
                  : "border-[#dce5df]"
              } ${href ? "hover:border-[#38836d]/50" : ""}`;

              return (
                <li key={conversation.id}>
                  {href ? (
                    <Link
                      href={href}
                      className={`${className} block sm:flex`}
                      aria-label={`Open conversation with ${getConversationUserName(counterpart)}`}
                    >
                      {row}
                    </Link>
                  ) : (
                    <div className={className}>{row}</div>
                  )}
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

function ConversationsListSkeleton() {
  return (
    <div className="space-y-3" aria-busy="true">
      <span className="sr-only">Loading conversations…</span>
      {["a", "b", "c", "d", "e"].map((key) => (
        <Skeleton key={key} className="h-[104px] rounded-2xl" />
      ))}
    </div>
  );
}

/** Page-level fallback while `useSearchParams` resolves (see page.tsx). */
export function ConversationsSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true">
      <span className="sr-only">Loading conversations…</span>
      <div className="space-y-3">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-9 w-48" />
        <Skeleton className="h-5 w-96 max-w-full" />
      </div>
      <Skeleton className="h-12 rounded-xl" />
      <ConversationsListSkeleton />
    </div>
  );
}
