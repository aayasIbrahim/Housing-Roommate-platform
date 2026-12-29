"use client";

import { Eye, RotateCcw } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";

import { AdminStatusBadge } from "@/components/admin/admin-status-badge";
import {
  formatCount,
  formatDateTime,
  initials,
  personName,
  statusLabel,
} from "@/components/admin/admin.shared";
import { inputClassName } from "@/components/modules/owner-application/owner-application.shared";
import {
  ClearFiltersButton,
  EmptyState,
  FilterSelect,
  ListErrorState,
  PageHeader,
  Pagination,
  QueryErrorBoundary,
  SearchInput,
} from "@/components/shared";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useAdminAuditLog, useAdminAuditLogs, useDebounce } from "@/hooks";
import { getApiErrorMessage } from "@/lib/api-error";
import {
  AdminAuditType,
  type AdminAuditLog,
  type AdminAuditLogListQuery,
} from "@/types";

const PAGE_LIMIT = 20;

const TARGET_TYPE_LABELS: Record<AdminAuditType, string> = {
  [AdminAuditType.USER]: "User",
  [AdminAuditType.USER_PROFILE]: "User profile",
  [AdminAuditType.OWNER_APPLICATION]: "Owner application",
  [AdminAuditType.PROPERTY]: "Property",
  [AdminAuditType.BOOKING]: "Booking",
  [AdminAuditType.PAYMENT]: "Payment",
  [AdminAuditType.REFUND]: "Refund",
  [AdminAuditType.REVIEW]: "Review",
  [AdminAuditType.REPORT]: "Report",
};

/** Admin list page that best matches a log's target type. */
const TARGET_TYPE_HREFS: Partial<Record<AdminAuditType, string>> = {
  [AdminAuditType.USER]: "/admin/users",
  [AdminAuditType.USER_PROFILE]: "/admin/profiles",
  [AdminAuditType.OWNER_APPLICATION]: "/admin/owner-applications",
  [AdminAuditType.PROPERTY]: "/admin/properties",
  [AdminAuditType.BOOKING]: "/admin/bookings",
  [AdminAuditType.PAYMENT]: "/admin/payments",
  [AdminAuditType.REFUND]: "/admin/payments",
  [AdminAuditType.REVIEW]: "/admin/reviews",
  [AdminAuditType.REPORT]: "/admin/reports",
};

const SORT_OPTIONS: { value: string; label: string }[] = [
  { value: "createdAt:desc", label: "Newest first" },
  { value: "createdAt:asc", label: "Oldest first" },
];

function parseTargetType(value: string | null): AdminAuditType | undefined {
  return (Object.values(AdminAuditType) as string[]).includes(value ?? "")
    ? (value as AdminAuditType)
    : undefined;
}

function parsePage(value: string | null): number {
  const page = Number(value);
  return Number.isInteger(page) && page > 0 ? page : 1;
}

function parseSort(value: string | null): {
  sortBy: "createdAt";
  sortOrder: "asc" | "desc";
} {
  const [, sortOrder] = (value ?? "").split(":");
  return {
    sortBy: "createdAt",
    sortOrder: sortOrder === "asc" ? "asc" : "desc",
  };
}

/**
 * Admin audit logs (/admin/audit-logs): every admin action the backend
 * modules record (role/status changes, property reviews, refunds, report
 * assignments, …). Filters (search, target type, date window, sort, page)
 * live in the URL search params like the other admin lists. Read-only —
 * logs are written system-side, there is no create endpoint.
 *
 * Suspense is used at two levels (like AdminUsers): this component reads
 * `useSearchParams()` (the page wraps it and shows the skeleton), and the
 * table reads `useSuspenseQuery` inside its own boundary below.
 */
export function AdminAuditLogs() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const targetType = parseTargetType(searchParams.get("targetType"));
  const searchTerm = searchParams.get("searchTerm") ?? "";
  const createdFrom = searchParams.get("createdFrom") ?? "";
  const createdTo = searchParams.get("createdTo") ?? "";
  const page = parsePage(searchParams.get("page"));
  const { sortBy, sortOrder } = parseSort(searchParams.get("sort"));

  const [searchInput, setSearchInput] = useState(searchTerm);
  const [selected, setSelected] = useState<AdminAuditLog | null>(null);

  const query: AdminAuditLogListQuery = {
    page,
    limit: PAGE_LIMIT,
    sortBy,
    sortOrder,
    ...(targetType ? { targetType } : {}),
    ...(searchTerm.trim() ? { searchTerm: searchTerm.trim() } : {}),
    ...(createdFrom ? { createdFrom } : {}),
    ...(createdTo ? { createdTo } : {}),
  };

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

  // Keep the search box in sync when the URL changes from elsewhere.
  useEffect(() => {
    setSearchInput(searchTerm);
  }, [searchTerm]);

  const debouncedSearch = useDebounce(searchInput, 400);
  useEffect(() => {
    const trimmed = debouncedSearch.trim();
    if (trimmed !== searchTerm.trim()) {
      updateParams({ searchTerm: trimmed || null, page: "1" });
    }
  }, [debouncedSearch, searchTerm, updateParams]);

  const hasActiveFilters = Boolean(
    targetType ||
      searchTerm.trim() ||
      createdFrom ||
      createdTo,
  );

  function clearFilters() {
    setSearchInput("");
    updateParams({
      targetType: null,
      searchTerm: null,
      createdFrom: null,
      createdTo: null,
      page: "1",
    });
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Moderation"
        title="Audit Logs"
        description="The trail of admin actions across NestMate — who changed what, and when. Open a log to see the recorded details."
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_190px_165px_165px_160px]">
        <SearchInput
          value={searchInput}
          onChange={setSearchInput}
          placeholder="Search action or actor name/email…"
          ariaLabel="Search audit logs"
        />
        <FilterSelect
          value={targetType ?? ""}
          onChange={(value) =>
            updateParams({ targetType: value || null, page: "1" })
          }
          ariaLabel="Filter by target type"
        >
          <option value="">All targets</option>
          {Object.values(AdminAuditType).map((value) => (
            <option key={value} value={value}>
              {TARGET_TYPE_LABELS[value]}
            </option>
          ))}
        </FilterSelect>
        <Input
          type="date"
          value={createdFrom}
          onChange={(event) =>
            updateParams({
              createdFrom: event.target.value || null,
              page: "1",
            })
          }
          aria-label="Created from date"
          className={inputClassName}
        />
        <Input
          type="date"
          value={createdTo}
          onChange={(event) =>
            updateParams({ createdTo: event.target.value || null, page: "1" })
          }
          aria-label="Created to date"
          className={inputClassName}
        />
        <FilterSelect
          value={`${sortBy}:${sortOrder}`}
          onChange={(value) => updateParams({ sort: value, page: "1" })}
          ariaLabel="Sort audit logs"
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
        fallback={(error, reset) => (
          <ListErrorState
            title="Failed to load audit logs"
            message={getApiErrorMessage(
              error,
              "Failed to load audit logs.",
            )}
            onRetry={reset}
          />
        )}
      >
        <Suspense fallback={<AuditLogsTableSkeleton />}>
          <AdminAuditLogsTable
            query={query}
            onSelect={setSelected}
            onPageChange={(nextPage) =>
              updateParams({ page: String(nextPage) })
            }
            onClearFilters={clearFilters}
          />
        </Suspense>
      </QueryErrorBoundary>

      <Dialog
        open={Boolean(selected)}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-2xl sm:max-w-2xl">
          {selected && (
            <AdminAuditLogDetail
              key={selected.id}
              log={selected}
              onDone={() => setSelected(null)}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function AdminAuditLogsTable({
  query,
  onSelect,
  onPageChange,
  onClearFilters,
}: {
  query: AdminAuditLogListQuery;
  onSelect: (log: AdminAuditLog) => void;
  onPageChange: (page: number) => void;
  onClearFilters: () => void;
}) {
  const { data } = useAdminAuditLogs(query);
  const logs = data.data;
  const meta = data.meta;

  if (logs.length === 0) {
    return (
      <EmptyState
        title="No audit logs match these filters."
        action={
          <Button
            type="button"
            variant="outline"
            onClick={onClearFilters}
            className="mt-4 rounded-xl px-4"
          >
            <RotateCcw aria-hidden="true" className="size-4" />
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
          ? `${formatCount(meta.total)} audit log${meta.total === 1 ? "" : "s"}`
          : ""}
      </p>
      <ul className="space-y-3">
        {logs.map((log) => {
          const actor = log.actor;
          return (
            <li
              key={log.id}
              className="flex flex-wrap items-center gap-4 rounded-2xl border border-[#dce5df] bg-white p-5 shadow-sm shadow-[#153b2f]/5"
            >
              {actor?.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element -- remote avatar URLs, same as the dashboard header
                <img
                  src={actor.imageUrl}
                  alt=""
                  className="size-11 shrink-0 rounded-full object-cover"
                />
              ) : (
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#e6f2ed] text-sm font-semibold text-[#176b5b]">
                  {actor ? initials(actor) : "SYS"}
                </span>
              )}
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-[#172a25]">
                  {actor ? personName(actor) || actor.email : "System"}
                  <span className="ml-2 font-medium text-[#40554d]">
                    {statusLabel(log.action)}
                  </span>
                </span>
                <span className="block truncate text-xs text-muted-foreground">
                  {actor ? `${actor.email} · ` : ""}
                  {TARGET_TYPE_LABELS[log.targetType]}
                  {log.targetId ? (
                    <>
                      {" · "}
                      <span className="font-mono">{log.targetId}</span>
                    </>
                  ) : null}
                  {log.ipAddress ? ` · ${log.ipAddress}` : ""}
                </span>
              </span>
              <span className="text-right text-xs text-muted-foreground">
                {formatDateTime(log.createdAt)}
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onSelect(log)}
                className="rounded-lg px-3"
              >
                <Eye aria-hidden="true" className="size-4" />
                View
              </Button>
            </li>
          );
        })}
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

function DetailFact({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl bg-[#f4f8f5] px-3.5 py-3">
      <p className="text-[11px] font-semibold tracking-wider text-[#7c8c85] uppercase">
        {label}
      </p>
      <div className="mt-1 text-sm font-semibold break-all text-[#263b35]">
        {children}
      </div>
    </div>
  );
}

function AdminAuditLogDetail({
  log,
  onDone,
}: {
  log: AdminAuditLog;
  onDone: () => void;
}) {
  // Fresh fetch by id; the list row snapshot is shown until it lands.
  const { data, isPending, isError, error } = useAdminAuditLog(log.id);
  const detail: AdminAuditLog = data?.data ?? log;
  const actor = detail.actor;
  const relatedHref = TARGET_TYPE_HREFS[detail.targetType];

  return (
    <>
      <DialogHeader>
        <DialogTitle className="normal-case tracking-normal">
          {statusLabel(detail.action)}
        </DialogTitle>
        <DialogDescription>
          {TARGET_TYPE_LABELS[detail.targetType]} ·{" "}
          {formatDateTime(detail.createdAt)}
          {isPending ? " · refreshing…" : ""}
        </DialogDescription>
      </DialogHeader>

      {isError ? (
        <p className="text-sm text-red-600">
          {getApiErrorMessage(error, "Failed to load this audit log.")}
        </p>
      ) : (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <DetailFact label="Action">{statusLabel(detail.action)}</DetailFact>
            <DetailFact label="Target type">
              {TARGET_TYPE_LABELS[detail.targetType]}
            </DetailFact>
            <DetailFact label="Target ID">
              <span className="font-mono text-xs">
                {detail.targetId ?? "—"}
              </span>
            </DetailFact>
            <DetailFact label="IP address">
              <span className="font-mono text-xs">
                {detail.ipAddress ?? "—"}
              </span>
            </DetailFact>
            <DetailFact label="Created at">
              {formatDateTime(detail.createdAt)}
            </DetailFact>
            <DetailFact label="Log ID">
              <span className="font-mono text-xs">{detail.id}</span>
            </DetailFact>
          </div>

          <div>
            <h3 className="mb-2 text-xs font-semibold tracking-widest text-[#7c8c85] uppercase">
              Actor
            </h3>
            {actor ? (
              <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#dce5df] px-4 py-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#e6f2ed] text-sm font-semibold text-[#176b5b]">
                  {initials(actor)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-[#172a25]">
                    {personName(actor) || actor.email}
                  </span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {actor.email}
                  </span>
                </span>
                <AdminStatusBadge status={actor.role} />
                <AdminStatusBadge status={actor.status} />
              </div>
            ) : (
              <p className="rounded-xl bg-[#f4f8f5] px-4 py-3 text-sm text-[#40554d]">
                Recorded by the system (no signed-in admin actor).
              </p>
            )}
          </div>

          <div>
            <h3 className="mb-2 text-xs font-semibold tracking-widest text-[#7c8c85] uppercase">
              Details
            </h3>
            {detail.details === null ||
            detail.details === undefined ? (
              <p className="rounded-xl bg-[#f4f8f5] px-4 py-3 text-sm text-[#40554d]">
                No details were recorded for this action.
              </p>
            ) : (
              <pre className="max-h-64 overflow-auto rounded-xl bg-[#f4f8f5] p-3 text-xs leading-5 text-[#263b35]">
                {JSON.stringify(detail.details, null, 2)}
              </pre>
            )}
          </div>

          {relatedHref && (
            <Button
              type="button"
              variant="outline"
              className="rounded-xl px-4"
              render={<Link href={relatedHref} onClick={onDone} />}
            >
              Open {TARGET_TYPE_LABELS[detail.targetType]}s
            </Button>
          )}
        </div>
      )}
    </>
  );
}

function AuditLogsTableSkeleton() {
  return (
    <div className="space-y-3" aria-busy="true">
      <span className="sr-only">Loading audit logs…</span>
      {["a", "b", "c", "d", "e"].map((key) => (
        <Skeleton key={key} className="h-[84px] rounded-2xl" />
      ))}
    </div>
  );
}

/** Page-level fallback while `useSearchParams` resolves (see page.tsx). */
export function AdminAuditLogsSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true">
      <span className="sr-only">Loading audit logs…</span>
      <div className="space-y-3">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-9 w-44" />
        <Skeleton className="h-5 w-96 max-w-full" />
      </div>
      <Skeleton className="h-12 rounded-xl" />
      <AuditLogsTableSkeleton />
    </div>
  );
}
