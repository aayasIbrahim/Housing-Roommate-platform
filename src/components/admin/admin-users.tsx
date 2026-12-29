"use client";

import { BadgeCheck, Eye, RotateCcw } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";

import { AdminStatusBadge } from "@/components/admin/admin-status-badge";
import { AdminUserDetail } from "@/components/admin/admin-user-detail";
import { QueryErrorBoundary } from "@/components/shared/query-error-boundary";
import {
  formatCount,
  formatDate,
  initials,
  personName,
} from "@/components/admin/admin.shared";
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
import { Dialog, DialogContent } from "@/components/ui/dialog";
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
      <PageHeader
        eyebrow="Management"
        title="Users"
        description="Browse and search every NestMate account. Open a user to change their role or block/unblock the account."
      />

      <div className="grid gap-3 sm:grid-cols-[1fr_180px_180px_190px]">
        <SearchInput
          value={searchInput}
          onChange={setSearchInput}
          placeholder="Search name, email or phone…"
          ariaLabel="Search users"
        />
        <FilterSelect
          value={role ?? ""}
          onChange={(value) => updateParams({ role: value || null, page: "1" })}
          ariaLabel="Filter by role"
        >
          <option value="">All roles</option>
          {Object.values(Role).map((value) => (
            <option key={value} value={value}>
              {value.charAt(0) + value.slice(1).toLowerCase()}
            </option>
          ))}
        </FilterSelect>
        <FilterSelect
          value={status ?? ""}
          onChange={(value) =>
            updateParams({ status: value || null, page: "1" })
          }
          ariaLabel="Filter by status"
        >
          <option value="">All statuses</option>
          {Object.values(UserStatus).map((value) => (
            <option key={value} value={value}>
              {value.charAt(0) + value.slice(1).toLowerCase()}
            </option>
          ))}
        </FilterSelect>
        <FilterSelect
          value={`${sortBy}:${sortOrder}`}
          onChange={(value) => updateParams({ sort: value, page: "1" })}
          ariaLabel="Sort users"
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </FilterSelect>
      </div>

      {hasActiveFilters && <ClearFiltersButton onClick={clearFilters} />}

      <QueryErrorBoundary
        onRetry={() =>
          void queryClient.invalidateQueries({ queryKey: ["admin", "users"] })
        }
        fallback={(error, reset) => (
          <ListErrorState
            title="Failed to load users"
            message={getApiErrorMessage(error, "Failed to load users.")}
            onRetry={reset}
          />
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
      <EmptyState
        title="No users match these filters."
        action={
          <Button
            type="button"
            variant="outline"
            onClick={onClearFilters}
            className="mt-4 rounded-xl px-4"
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            Clear filters
          </Button>
        }
      />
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

      {meta && (
        <Pagination
          page={meta.page}
          totalPages={meta.totalPages}
          total={meta.total}
          onPageChange={onPageChange}
        />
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
