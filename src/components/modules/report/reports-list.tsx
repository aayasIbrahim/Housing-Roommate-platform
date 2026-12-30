"use client";

import { Flag, RotateCcw } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import { AdminStatusBadge } from "@/components/admin/admin-status-badge";
import { ReportDetailDialog } from "@/components/modules/report/report-detail-dialog";
import {
  formatReportDateTime,
  getPartyName,
  getReportTargetLabel,
} from "@/components/modules/report/report.shared";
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
import { useDebounce, useReportList } from "@/hooks";
import { getApiErrorMessage } from "@/lib/api-error";
import { ReportStatus, type ReportListQuery, type ReportSortBy } from "@/types";

const PAGE_LIMIT = 10;

const SORT_OPTIONS: { value: string; label: string }[] = [
  { value: "createdAt:desc", label: "Newest first" },
  { value: "createdAt:asc", label: "Oldest first" },
  { value: "updatedAt:desc", label: "Recently updated" },
  { value: "resolvedAt:desc", label: "Recently resolved" },
];

function parseStatus(value: string | null): ReportStatus | undefined {
  return (Object.values(ReportStatus) as string[]).includes(value ?? "")
    ? (value as ReportStatus)
    : undefined;
}

function parsePage(value: string | null): number {
  const page = Number(value);
  return Number.isInteger(page) && page > 0 ? page : 1;
}

function parseSort(value: string | null): {
  sortBy: ReportSortBy;
  sortOrder: "asc" | "desc";
} {
  const [sortBy, sortOrder] = (value ?? "").split(":");
  const validSortBy: ReportSortBy[] = ["createdAt", "updatedAt", "resolvedAt"];
  return {
    sortBy: validSortBy.includes(sortBy as ReportSortBy)
      ? (sortBy as ReportSortBy)
      : "createdAt",
    sortOrder: sortOrder === "asc" ? "asc" : "desc",
  };
}

/**
 * Report lists: the signed-in user's filed reports (`mode="my"` — seeker and
 * owner dashboards, GET /reports/my) or the admin moderation queue
 * (`mode="admin"` — GET /reports/admin/all).
 *
 * Filters (status, search, sort, page) live in the URL search params like
 * the notifications screen, so views are shareable. "View details" opens
 * the report dialog (withdraw for the reporter; assign/status/delete for
 * admins).
 *
 * Must sit inside a <Suspense> boundary (reads `useSearchParams()`).
 */
export function ReportsList({ mode = "my" }: { mode?: "my" | "admin" }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const isAdmin = mode === "admin";

  const status = parseStatus(searchParams.get("status"));
  const searchTerm = searchParams.get("searchTerm") ?? "";
  const page = parsePage(searchParams.get("page"));
  const { sortBy, sortOrder } = parseSort(searchParams.get("sort"));

  const [searchInput, setSearchInput] = useState(searchTerm);
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);

  const query: ReportListQuery = {
    page,
    limit: PAGE_LIMIT,
    sortBy,
    sortOrder,
    ...(status ? { status } : {}),
    ...(searchTerm.trim() ? { searchTerm: searchTerm.trim() } : {}),
  };

  const { data, isPending, isError, error, refetch, isFetching } =
    useReportList(mode, query);
  const reports = data?.data ?? [];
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

  const hasActiveFilters = Boolean(status || searchTerm.trim());

  function clearFilters() {
    setSearchInput("");
    updateParams({ status: null, searchTerm: null, page: "1" });
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={isAdmin ? "Moderation" : "Safety"}
        title="Reports"
        description={
          isAdmin
            ? "Every report filed by users — assign one to an admin, move it under review, resolve or dismiss it. The reporter is notified of status changes."
            : "Reports you have filed about listings, bookings and users. Open one to see its status and outcome, or withdraw it while it is still open."
        }
      />

      <div className="grid gap-3 sm:grid-cols-[1fr_180px_200px]">
        <SearchInput
          value={searchInput}
          onChange={setSearchInput}
          placeholder="Search reason, details or property…"
          ariaLabel="Search reports"
        />
        <FilterSelect
          value={status ?? ""}
          onChange={(value) =>
            updateParams({ status: value || null, page: "1" })
          }
          ariaLabel="Filter by status"
        >
          <option value="">All statuses</option>
          <option value={ReportStatus.OPEN}>Open</option>
          <option value={ReportStatus.UNDER_REVIEW}>Under review</option>
          <option value={ReportStatus.RESOLVED}>Resolved</option>
          <option value={ReportStatus.DISMISSED}>Dismissed</option>
        </FilterSelect>
        <FilterSelect
          value={`${sortBy}:${sortOrder}`}
          onChange={(value) => updateParams({ sort: value, page: "1" })}
          ariaLabel="Sort reports"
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
        <ReportsListSkeleton />
      ) : isError ? (
        <ListErrorState
          title="Failed to load reports"
          message={getApiErrorMessage(error, "Failed to load reports.")}
          onRetry={() => void refetch()}
        />
      ) : reports.length === 0 ? (
        <EmptyState
          icon={
            <Flag
              aria-hidden="true"
              className="mx-auto size-8 text-[#9db8ab]"
            />
          }
          title={
            hasActiveFilters
              ? "No reports match these filters."
              : isAdmin
                ? "No reports in the queue."
                : "You have not filed any reports."
          }
          description={
            hasActiveFilters
              ? "Try a different search term or status."
              : isAdmin
                ? "When users report a listing, booking or person, it will show up here for review."
                : "Spot something wrong on a property, booking or conversation? Use its Report button and it will show up here."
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
            {meta ? `${meta.total} report${meta.total === 1 ? "" : "s"}` : ""}
            {isFetching ? " · Updating…" : ""}
          </p>

          <ul className="space-y-3">
            {reports.map((report) => (
              <li
                key={report.id}
                className="rounded-2xl border border-[#dce5df] bg-white p-5 shadow-sm shadow-[#153b2f]/5"
              >
                <div className="flex flex-wrap items-start gap-4">
                  <span
                    aria-hidden="true"
                    className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#e6f2ed] text-[#176b5b]"
                  >
                    <Flag className="size-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-sm font-semibold text-[#172a25]">
                        {report.reason}
                      </h2>
                      <AdminStatusBadge status={report.status} />
                    </div>
                    <p className="mt-1 text-sm text-[#40554d]">
                      About {getReportTargetLabel(report)}
                      {report.reportedUser && report.property
                        ? ` · user ${getPartyName(report.reportedUser) || report.reportedUser.email}`
                        : ""}
                      {report.booking
                        ? ` · Booking ${report.booking.status}`
                        : ""}
                    </p>
                    {report.details && (
                      <p className="mt-1 line-clamp-2 text-sm text-[#6b7f76]">
                        {report.details}
                      </p>
                    )}
                    <p className="mt-2 text-xs text-muted-foreground">
                      Filed {formatReportDateTime(report.createdAt)}
                      {isAdmin
                        ? ` by ${getPartyName(report.reporter) || report.reporter.role} (${report.reporter.role})`
                        : ""}
                      {report.assignee
                        ? ` · Assigned to ${getPartyName(report.assignee) || report.assignee.email}`
                        : isAdmin
                          ? " · Unassigned"
                          : ""}
                      {report.resolution
                        ? ` · Outcome: ${report.resolution}`
                        : ""}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedReportId(report.id)}
                    className="rounded-lg px-3"
                  >
                    View details
                  </Button>
                </div>
              </li>
            ))}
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

      <ReportDetailDialog
        reportId={selectedReportId}
        mode={mode}
        onClose={() => setSelectedReportId(null)}
      />
    </div>
  );
}

function ReportsListSkeleton() {
  return (
    <div className="space-y-3" aria-busy="true">
      <span className="sr-only">Loading reports…</span>
      {["a", "b", "c", "d", "e"].map((key) => (
        <Skeleton key={key} className="h-[104px] rounded-2xl" />
      ))}
    </div>
  );
}

/** Page-level fallback while `useSearchParams` resolves (see page.tsx). */
export function ReportsSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true">
      <span className="sr-only">Loading reports…</span>
      <div className="space-y-3">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-9 w-48" />
        <Skeleton className="h-5 w-96 max-w-full" />
      </div>
      <Skeleton className="h-12 rounded-xl" />
      <ReportsListSkeleton />
    </div>
  );
}
