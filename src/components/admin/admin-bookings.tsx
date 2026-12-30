"use client";

import { RotateCcw, XCircle } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";

import { formatCount, personName } from "@/components/admin/admin.shared";
import { BookingCard } from "@/components/modules/booking/booking-card";
import {
  BOOKING_STATUS_OPTIONS,
  canAdminCancelBooking,
} from "@/components/modules/booking/booking.shared";
import { CancelBookingDialog } from "@/components/modules/booking/cancel-booking-dialog";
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
import { Skeleton } from "@/components/ui/skeleton";
import { useDebounce, useSuspenseAdminBookings } from "@/hooks";
import { getApiErrorMessage } from "@/lib/api-error";
import { BookingStatus } from "@/types/admin.types";
import type { Booking, BookingListQuery } from "@/types";

const PAGE_LIMIT = 20;

const SORT_OPTIONS: { value: string; label: string }[] = [
  { value: "createdAt:desc", label: "Newest first" },
  { value: "createdAt:asc", label: "Oldest first" },
  { value: "moveInDate:asc", label: "Move-in soonest" },
  { value: "moveInDate:desc", label: "Move-in latest" },
];

function parseStatus(value: string | null): BookingStatus | undefined {
  return (Object.values(BookingStatus) as string[]).includes(value ?? "")
    ? (value as BookingStatus)
    : undefined;
}

function parsePage(value: string | null): number {
  const page = Number(value);
  return Number.isInteger(page) && page > 0 ? page : 1;
}

function parseSort(value: string | null): {
  sortBy: BookingListQuery["sortBy"];
  sortOrder: "asc" | "desc";
} {
  const [sortBy, sortOrder] = (value ?? "").split(":");
  const allowed: NonNullable<BookingListQuery["sortBy"]>[] = [
    "createdAt",
    "moveInDate",
  ];
  return {
    sortBy: allowed.includes(sortBy as never)
      ? (sortBy as NonNullable<BookingListQuery["sortBy"]>)
      : "createdAt",
    sortOrder: sortOrder === "asc" ? "asc" : "desc",
  };
}

/**
 * Admin bookings (/admin/bookings): every booking across NestMate, with
 * filters (status, search, sort, page) in the URL search params like the
 * other admin lists. Admins can cancel a booking (audited server-side).
 *
 * Suspense is used at two levels (like AdminAuditLogs): this component
 * reads `useSearchParams()` (the page wraps it and shows the skeleton),
 * and the table reads `useSuspenseQuery` inside its own boundary below.
 */
export function AdminBookings() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const status = parseStatus(searchParams.get("status"));
  const searchTerm = searchParams.get("searchTerm") ?? "";
  const page = parsePage(searchParams.get("page"));
  const { sortBy, sortOrder } = parseSort(searchParams.get("sort"));

  const [searchInput, setSearchInput] = useState(searchTerm);
  const [cancelling, setCancelling] = useState<Booking | null>(null);

  const query: BookingListQuery = {
    page,
    limit: PAGE_LIMIT,
    sortBy,
    sortOrder,
    ...(status ? { status } : {}),
    ...(searchTerm.trim() ? { searchTerm: searchTerm.trim() } : {}),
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

  const hasActiveFilters = Boolean(status || searchTerm.trim());

  function clearFilters() {
    setSearchInput("");
    updateParams({ status: null, searchTerm: null, page: "1" });
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Moderation"
        title="Bookings"
        description="Every booking request across NestMate — approve and reject happen on the owner's side; admins can cancel any booking that needs intervention."
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_190px_180px]">
        <SearchInput
          value={searchInput}
          onChange={setSearchInput}
          placeholder="Search by property, city, seeker, or owner…"
          ariaLabel="Search bookings"
        />
        <FilterSelect
          value={status ?? ""}
          onChange={(value) =>
            updateParams({ status: value || null, page: "1" })
          }
          ariaLabel="Filter by status"
        >
          <option value="">All statuses</option>
          {BOOKING_STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </FilterSelect>
        <FilterSelect
          value={`${sortBy}:${sortOrder}`}
          onChange={(value) => updateParams({ sort: value, page: "1" })}
          ariaLabel="Sort bookings"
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
            title="Failed to load bookings"
            message={getApiErrorMessage(error, "Failed to load bookings.")}
            onRetry={reset}
          />
        )}
      >
        <Suspense fallback={<AdminBookingsTableSkeleton />}>
          <AdminBookingsTable
            query={query}
            onCancel={setCancelling}
            onPageChange={(nextPage) =>
              updateParams({ page: String(nextPage) })
            }
            onClearFilters={clearFilters}
          />
        </Suspense>
      </QueryErrorBoundary>

      <CancelBookingDialog
        booking={cancelling}
        onClose={() => setCancelling(null)}
      />
    </div>
  );
}

function AdminBookingsTable({
  query,
  onCancel,
  onPageChange,
  onClearFilters,
}: {
  query: BookingListQuery;
  onCancel: (booking: Booking) => void;
  onPageChange: (page: number) => void;
  onClearFilters: () => void;
}) {
  const { data } = useSuspenseAdminBookings(query);
  const bookings = data.data;
  const meta = data.meta;

  if (bookings.length === 0) {
    return (
      <EmptyState
        title="No bookings match these filters."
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
          ? `${formatCount(meta.total)} booking${meta.total === 1 ? "" : "s"}`
          : ""}
      </p>
      <ul className="space-y-3">
        {bookings.map((booking) => (
          <BookingCard
            key={booking.id}
            booking={booking}
            meta={
              <span className="mt-1 block truncate text-xs text-muted-foreground">
                Seeker: {personName(booking.seeker) || booking.seeker.email}
                {booking.seeker.email ? ` · ${booking.seeker.email}` : ""}
                {" · "}Owner: {personName(booking.owner) || booking.owner.email}
                {booking.owner.email ? ` · ${booking.owner.email}` : ""}
                {booking.status === BookingStatus.CANCELLED &&
                booking.cancellationReason
                  ? ` · Cancelled: ${booking.cancellationReason}`
                  : ""}
              </span>
            }
          >
            {canAdminCancelBooking(booking) && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onCancel(booking)}
                className="rounded-lg px-3 text-red-600 hover:text-red-700"
              >
                <XCircle aria-hidden="true" className="size-4" />
                Cancel booking
              </Button>
            )}
          </BookingCard>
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

function AdminBookingsTableSkeleton() {
  return (
    <div className="space-y-3" aria-busy="true">
      <span className="sr-only">Loading bookings…</span>
      {["a", "b", "c", "d", "e"].map((key) => (
        <Skeleton key={key} className="h-[96px] rounded-2xl" />
      ))}
    </div>
  );
}

/** Page-level fallback while `useSearchParams` resolves (see page.tsx). */
export function AdminBookingsSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true">
      <span className="sr-only">Loading bookings…</span>
      <div className="space-y-3">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-9 w-44" />
        <Skeleton className="h-5 w-96 max-w-full" />
      </div>
      <Skeleton className="h-12 rounded-xl" />
      <AdminBookingsTableSkeleton />
    </div>
  );
}
