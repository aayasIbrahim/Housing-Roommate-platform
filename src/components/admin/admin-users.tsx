"use client";

import {
  BadgeCheck,
  ChevronLeft,
  ChevronRight,
  Eye,
  RotateCcw,
  Search,
  TriangleAlert,
} from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";

import { AdminStatusBadge } from "@/components/admin/admin-status-badge";
import { AdminUserDetail } from "@/components/admin/admin-user-detail";
import { QueryErrorBoundary } from "@/components/admin/query-error-boundary";
import {
  formatCount,
  formatDate,
  initials,
  personName,
} from "@/components/admin/admin.shared";
import {
  inputClassName,
  selectClassName,
} from "@/components/modules/owner-application/owner-application.shared";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useAdminUsers, useDebounce, useGetMe } from "@/hooks";
import { getApiErrorMessage } from "@/lib/api-error";
import { useQueryClient } from "@tanstack/react-query";
import {
  Role,
  UserStatus,
  type AdminUserListQuery,
  type AdminUserSortBy,
  type SafeUser,
} from "@/types";

const PAGE_LIMIT = 10;

const SORT_OPTIONS: { value: string; label: string }[] = [
  { value: "createdAt:desc", label: "Newest first" },
  { value: "createdAt:asc", label: "Oldest first" },
  { value: "firstName:asc", label: "Name A–Z" },
  { value: "firstName:desc", label: "Name Z–A" },
];

function parseRole(value: string | null): Role | undefined {
  return (Object.values(Role) as string[]).includes(value ?? "")
    ? (value as Role)
    : undefined;
}

function parseStatus(value: string | null): UserStatus | undefined {
  return (Object.values(UserStatus) as string[]).includes(value ?? "")
    ? (value as UserStatus)
    : undefined;
}

function parsePage(value: string | null): number {
  const page = Number(value);
  return Number.isInteger(page) && page > 0 ? page : 1;
}

function parseSort(value: string | null): {
  sortBy: AdminUserSortBy;
  sortOrder: "asc" | "desc";
} {
  const [sortBy, sortOrder] = (value ?? "").split(":");
  const validSortBy: AdminUserSortBy[] = ["createdAt", "firstName"];
  return {
    sortBy: validSortBy.includes(sortBy as AdminUserSortBy)
      ? (sortBy as AdminUserSortBy)
      : "createdAt",
    sortOrder: sortOrder === "asc" ? "asc" : "desc",
  };
}

/**
 * Admin users (/admin/users): search/filter/sort/pagination all live in the
 * URL search params, so views are shareable and survive back/forward.
 *
 * Suspense is used at two levels on purpose:
 * - this component reads `useSearchParams()` (Next.js requires a Suspense
 *   boundary around it — the page wraps it and shows `AdminUsersSkeleton`);
 * - the table reads `useSuspenseQuery`, wrapped in its own boundary below
 *   so only the list area suspends while filters/header stay interactive.
 */
export function AdminUsers() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const { data: meData } = useGetMe();
  const currentUserId = meData?.data.id;

  const role = parseRole(searchParams.get("role"));
  const status = parseStatus(searchParams.get("status"));
  const searchTerm = searchParams.get("searchTerm") ?? "";
  const page = parsePage(searchParams.get("page"));
  const { sortBy, sortOrder } = parseSort(searchParams.get("sort"));

  const [searchInput, setSearchInput] = useState(searchTerm);
  const [selectedUser, setSelectedUser] = useState<SafeUser | null>(null);

  const query: AdminUserListQuery = {
    page,
    limit: PAGE_LIMIT,
    sortBy,
    sortOrder,
    ...(role ? { role } : {}),
    ...(status ? { status } : {}),
    ...(searchTerm.trim() ? { searchTerm: searchTerm.trim() } : {}),
  };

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

  // Keep the input in sync when the URL changes from elsewhere (back button,
  // clear-filters button).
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

  const hasActiveFilters = Boolean(role || status || searchTerm.trim());

  function clearFilters() {
    setSearchInput("");
    updateParams({ role: null, status: null, searchTerm: null, page: "1" });
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="inline-flex items-center gap-2 text-sm font-semibold text-[#176b5b]">
          <span className="size-1.5 rounded-full bg-[#3d9a77]" />
          Management
        </p>
        <h1 className="mt-2 text-[28px] font-semibold tracking-tight text-[#172a25] sm:text-[34px]">
          Users
        </h1>
        <p className="mt-1 max-w-2xl text-[15px] leading-6 text-muted-foreground">
          Browse and search every NestMate account. Open a user to change their
          role or block/unblock the account.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-[1fr_180px_180px_190px]">
        <div className="relative">
          <Search
            aria-hidden="true"
            className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[#7c8c85]"
          />
          <Input
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search name, email or phone…"
            aria-label="Search users"
            className={`${inputClassName} pl-10`}
          />
        </div>
        <select
          value={role ?? ""}
          onChange={(event) =>
            updateParams({ role: event.target.value || null, page: "1" })
          }
          aria-label="Filter by role"
          className={selectClassName}
        >
          <option value="">All roles</option>
          {Object.values(Role).map((value) => (
            <option key={value} value={value}>
              {value.charAt(0) + value.slice(1).toLowerCase()}
            </option>
          ))}
        </select>
        <select
          value={status ?? ""}
          onChange={(event) =>
            updateParams({ status: event.target.value || null, page: "1" })
          }
          aria-label="Filter by status"
          className={selectClassName}
        >
          <option value="">All statuses</option>
          {Object.values(UserStatus).map((value) => (
            <option key={value} value={value}>
              {value.charAt(0) + value.slice(1).toLowerCase()}
            </option>
          ))}
        </select>
        <select
          value={`${sortBy}:${sortOrder}`}
          onChange={(event) =>
            updateParams({ sort: event.target.value, page: "1" })
          }
          aria-label="Sort users"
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
          <RotateCcw className="size-3.5" aria-hidden="true" />
          Clear filters
        </button>
      )}

      <QueryErrorBoundary
        onRetry={() =>
          void queryClient.invalidateQueries({ queryKey: ["admin", "users"] })
        }
        fallback={(error, reset) => (
          <section className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
            <TriangleAlert
              className="mx-auto size-8 text-red-500"
              aria-hidden="true"
            />
            <h2 className="mt-3 text-base font-semibold text-red-800">
              Failed to load users
            </h2>
            <p className="mx-auto mt-1 max-w-md text-sm text-red-700">
              {getApiErrorMessage(error, "Failed to load users.")}
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={reset}
              className="mt-4 rounded-xl border-red-300 bg-white px-5 text-red-700 hover:bg-red-100"
            >
              Retry
            </Button>
          </section>
        )}
      >
        <Suspense fallback={<UsersTableSkeleton />}>
          <AdminUsersTable
            query={query}
            currentUserId={currentUserId}
            onSelect={setSelectedUser}
            onPageChange={(nextPage) =>
              updateParams({ page: String(nextPage) })
            }
            onClearFilters={clearFilters}
          />
        </Suspense>
      </QueryErrorBoundary>

      <Dialog
        open={Boolean(selectedUser)}
        onOpenChange={(open) => {
          if (!open) setSelectedUser(null);
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-2xl sm:max-w-lg">
          {selectedUser && (
            <AdminUserDetail
              key={selectedUser.id}
              user={selectedUser}
              isSelf={selectedUser.id === currentUserId}
              onDone={() => setSelectedUser(null)}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function AdminUsersTable({
  query,
  currentUserId,
  onSelect,
  onPageChange,
  onClearFilters,
}: {
  query: AdminUserListQuery;
  currentUserId?: string;
  onSelect: (user: SafeUser) => void;
  onPageChange: (page: number) => void;
  onClearFilters: () => void;
}) {
  const { data } = useAdminUsers(query);
  const users = data.data;
  const meta = data.meta;

  if (users.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-[#cfe0d6] bg-white p-8 text-center">
        <p className="text-sm text-muted-foreground">
          No users match these filters.
        </p>
        <Button
          type="button"
          variant="outline"
          onClick={onClearFilters}
          className="mt-4 rounded-xl px-4"
        >
          <RotateCcw className="size-4" aria-hidden="true" />
          Clear filters
        </Button>
      </div>
    );
  }

  return (
    <>
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {meta
          ? `${formatCount(meta.total)} user${meta.total === 1 ? "" : "s"}`
          : ""}
      </p>
      <ul className="space-y-3">
        {users.map((user) => (
          <li
            key={user.id}
            className="flex flex-wrap items-center gap-4 rounded-2xl border border-[#dce5df] bg-white p-5 shadow-sm shadow-[#153b2f]/5"
          >
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#e6f2ed] text-sm font-semibold text-[#176b5b]">
              {initials(user)}
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-1.5">
                <span className="truncate text-sm font-semibold text-[#172a25]">
                  {personName(user)}
                </span>
                {user.id === currentUserId && (
                  <span className="shrink-0 rounded-full bg-[#e6f2ed] px-2 py-0.5 text-[11px] font-semibold text-[#176b5b]">
                    You
                  </span>
                )}
                {user.emailVerified && (
                  <BadgeCheck
                    className="size-4 shrink-0 text-[#176b5b]"
                    aria-label="Email verified"
                  />
                )}
              </span>
              <span className="block truncate text-xs text-muted-foreground">
                {user.email}
                {user.phone ? ` · ${user.phone}` : ""} · Joined{" "}
                {formatDate(user.createdAt)}
              </span>
            </span>
            <AdminStatusBadge status={user.role} />
            <AdminStatusBadge status={user.status} />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onSelect(user)}
              className="rounded-lg px-3"
            >
              <Eye aria-hidden="true" className="size-4" />
              View
            </Button>
          </li>
        ))}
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
              onClick={() => onPageChange(meta.page - 1)}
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
              onClick={() => onPageChange(meta.page + 1)}
              className="rounded-lg px-3"
            >
              Next
              <ChevronRight aria-hidden="true" className="size-4" />
            </Button>
          </div>
        </div>
      )}
    </>
  );
}

function UsersTableSkeleton() {
  return (
    <div className="space-y-3" aria-busy="true">
      <span className="sr-only">Loading users…</span>
      {["a", "b", "c", "d", "e"].map((key) => (
        <Skeleton key={key} className="h-[84px] rounded-2xl" />
      ))}
    </div>
  );
}

/** Page-level fallback while `useSearchParams` resolves (see page.tsx). */
export function AdminUsersSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true">
      <span className="sr-only">Loading users…</span>
      <div className="space-y-3">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-9 w-32" />
        <Skeleton className="h-5 w-96 max-w-full" />
      </div>
      <Skeleton className="h-12 rounded-xl" />
      <UsersTableSkeleton />
    </div>
  );
}
