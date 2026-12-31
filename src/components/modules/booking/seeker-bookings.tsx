"use client";

import { CreditCard, Eye, RotateCcw, Star, XCircle } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import { personName } from "@/components/admin/admin.shared";
import { BookingCard } from "@/components/modules/booking/booking-card";
import {
  canCancelBooking,
  BOOKING_STATUS_OPTIONS,
} from "@/components/modules/booking/booking.shared";
import { CancelBookingDialog } from "@/components/modules/booking/cancel-booking-dialog";
import { PayBookingDialog } from "@/components/modules/payment/pay-booking-dialog";
import { RatingStars } from "@/components/modules/review/rating-stars";
import { WriteReviewDialog } from "@/components/modules/review/review-form-dialog";
import { ReportButton } from "@/components/modules/report/report-button";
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
import { useDebounce, useMyBookings } from "@/hooks";
import { getApiErrorMessage } from "@/lib/api-error";
import { BookingStatus } from "@/types/admin.types";
import type { Booking, BookingListQuery } from "@/types";
import { SeekerBookingsSkeleton } from "./seeker-booking-skeleton";

const PAGE_LIMIT = 10;

function parseStatus(value: string | null): BookingStatus | undefined {
  return (Object.values(BookingStatus) as string[]).includes(value ?? "")
    ? (value as BookingStatus)
    : undefined;
}

function parsePage(value: string | null): number {
  const page = Number(value);
  return Number.isInteger(page) && page > 0 ? page : 1;
}

/**
 * The seeker's own bookings (/seeker/bookings): every status, with cancel
 * for bookings that can still be cancelled and payment (Stripe checkout)
 * for APPROVED/COMPLETED ones. Filters (status, search,
 * page) live in the URL search params.
 * Must sit inside a <Suspense> boundary (reads `useSearchParams()`).
 */
export function SeekerBookings() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const status = parseStatus(searchParams.get("status"));
  const searchTerm = searchParams.get("searchTerm") ?? "";
  const page = parsePage(searchParams.get("page"));

  const [searchInput, setSearchInput] = useState(searchTerm);
  const [cancelling, setCancelling] = useState<Booking | null>(null);
  const [paying, setPaying] = useState<Booking | null>(null);
  const [reviewing, setReviewing] = useState<Booking | null>(null);

  const query: BookingListQuery = {
    page,
    limit: PAGE_LIMIT,
    sortBy: "createdAt",
    sortOrder: "desc",
    ...(status ? { status } : {}),
    ...(searchTerm.trim() ? { searchTerm: searchTerm.trim() } : {}),
  };

  const { data, isPending, isError, error, refetch } = useMyBookings(query);
  const bookings = data?.data ?? [];
  const meta = data?.meta;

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

  useEffect(() => setSearchInput(searchTerm), [searchTerm]);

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
        eyebrow="My bookings"
        title="My bookings"
        description="Requests you sent to property owners — track each one here and cancel while it is still pending or approved."
      />

      <div className="grid gap-3 sm:grid-cols-[1fr_190px]">
        <SearchInput
          value={searchInput}
          onChange={setSearchInput}
          placeholder="Search by property title or city…"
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
      </div>

      {hasActiveFilters && <ClearFiltersButton onClick={clearFilters} />}

      {isPending ? (
        <SeekerBookingsSkeleton />
      ) : isError ? (
        <ListErrorState
          title="Failed to load bookings"
          message={getApiErrorMessage(error, "Failed to load your bookings.")}
          onRetry={() => void refetch()}
        />
      ) : bookings.length === 0 ? (
        <EmptyState
          title={
            hasActiveFilters
              ? "No bookings match these filters."
              : "No bookings yet."
          }
          description={
            hasActiveFilters
              ? undefined
              : "When you request a property, it will show up here."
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
          <ul className="space-y-3">
            {bookings.map((booking) => (
              <BookingCard
                key={booking.id}
                booking={booking}
                meta={
                  <span className="mt-1 block truncate text-xs text-muted-foreground">
                    Owner: {personName(booking.owner) || booking.owner.email}
                    {booking.owner.email ? ` · ${booking.owner.email}` : ""}
                    {booking.status === BookingStatus.CANCELLED &&
                    booking.cancellationReason
                      ? ` · Cancelled: ${booking.cancellationReason}`
                      : ""}
                  </span>
                }
              >
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="rounded-lg px-3"
                    render={
                      <Link href={`/seeker/properties/${booking.propertyId}`} />
                    }
                  >
                    <Eye aria-hidden="true" className="size-4" />
                    View property
                  </Button>
                  <ReportButton
                    targets={{
                      bookingId: booking.id,
                      reportedUserId: booking.owner.id,
                    }}
                    targetLabel={`the booking for “${booking.property.title}” with ${personName(booking.owner) || booking.owner.email}`}
                    className="rounded-lg px-3"
                  />
                  {(booking.status === BookingStatus.APPROVED ||
                    booking.status === BookingStatus.COMPLETED) && (
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => setPaying(booking)}
                      className="rounded-lg px-3"
                    >
                      <CreditCard aria-hidden="true" className="size-4" />
                      Pay
                    </Button>
                  )}
                  {booking.status === BookingStatus.COMPLETED &&
                    !booking.review && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setReviewing(booking)}
                        className="rounded-lg px-3"
                      >
                        <Star aria-hidden="true" className="size-4" />
                        Review
                      </Button>
                    )}
                  {booking.review && (
                    <span className="inline-flex items-center gap-1.5 px-1 text-xs text-muted-foreground">
                      <RatingStars rating={booking.review.rating} />
                      Reviewed
                    </span>
                  )}
                  {canCancelBooking(booking) && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setCancelling(booking)}
                      className="rounded-lg px-3 text-red-600 hover:text-red-700"
                    >
                      <XCircle aria-hidden="true" className="size-4" />
                      Cancel
                    </Button>
                  )}
                </div>
              </BookingCard>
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

      <CancelBookingDialog
        booking={cancelling}
        onClose={() => setCancelling(null)}
      />

      <PayBookingDialog booking={paying} onClose={() => setPaying(null)} />

      <WriteReviewDialog
        booking={reviewing}
        onClose={() => setReviewing(null)}
      />
    </div>
  );
}
