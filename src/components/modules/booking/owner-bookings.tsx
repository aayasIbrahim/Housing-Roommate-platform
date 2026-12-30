"use client";

import { CheckCircle2, RotateCcw, XCircle } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import { personName } from "@/components/admin/admin.shared";
import { BookingCard } from "@/components/modules/booking/booking-card";
import {
  BOOKING_STATUS_OPTIONS,
  canCancelBooking,
  canCompleteBooking,
} from "@/components/modules/booking/booking.shared";
import { CancelBookingDialog } from "@/components/modules/booking/cancel-booking-dialog";
import { ReportButton } from "@/components/modules/report/report-button";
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
import { toast } from "@/components/ui/toast";
import {
  useCompleteBooking,
  useDebounce,
  useIncomingBookings,
  useRespondToBooking,
} from "@/hooks";
import { getApiErrorMessage } from "@/lib/api-error";
import { BookingStatus } from "@/types/admin.types";
import type { Booking, BookingListQuery } from "@/types";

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

type ConfirmAction = "approve" | "reject" | "complete";

/**
 * Booking requests received by the signed-in owner (/owner/bookings):
 * approve/reject while PENDING, complete once an APPROVED stay has
 * started, and cancel any booking that can still be cancelled. Filters
 * (status, search, page) live in the URL search params.
 * Must sit inside a <Suspense> boundary (reads `useSearchParams()`).
 */
export function OwnerBookings() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const status = parseStatus(searchParams.get("status"));
  const searchTerm = searchParams.get("searchTerm") ?? "";
  const page = parsePage(searchParams.get("page"));

  const [searchInput, setSearchInput] = useState(searchTerm);
  const [cancelling, setCancelling] = useState<Booking | null>(null);
  const [confirmingKey, setConfirmingKey] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const query: BookingListQuery = {
    page,
    limit: PAGE_LIMIT,
    sortBy: "createdAt",
    sortOrder: "desc",
    ...(status ? { status } : {}),
    ...(searchTerm.trim() ? { searchTerm: searchTerm.trim() } : {}),
  };

  const { data, isPending, isError, error, refetch } =
    useIncomingBookings(query);
  const bookings = data?.data ?? [];
  const meta = data?.meta;

  const { mutate: respond } = useRespondToBooking();
  const { mutate: complete } = useCompleteBooking();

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

  function handleRespond(
    booking: Booking,
    action: Extract<ConfirmAction, "approve" | "reject">,
  ) {
    setBusyId(booking.id);
    respond(
      {
        id: booking.id,
        payload: {
          status:
            action === "approve"
              ? BookingStatus.APPROVED
              : BookingStatus.REJECTED,
        },
      },
      {
        onSuccess: () => {
          toast.add({
            title:
              action === "approve" ? "Booking approved" : "Booking rejected",
            description:
              action === "approve"
                ? "The property is now marked as rented."
                : "The seeker has been notified.",
            type: "success",
          });
          setConfirmingKey(null);
        },
        onError: (err) => toastError(err, "Failed to respond to this booking."),
        onSettled: () => setBusyId(null),
      },
    );
  }

  function handleComplete(booking: Booking) {
    setBusyId(booking.id);
    complete(booking.id, {
      onSuccess: () => {
        toast.add({
          title: "Booking completed",
          description: "The property is available to other seekers again.",
          type: "success",
        });
        setConfirmingKey(null);
      },
      onError: (err) => toastError(err, "Failed to complete this booking."),
      onSettled: () => setBusyId(null),
    });
  }

  function confirming(booking: Booking, action: ConfirmAction): boolean {
    return confirmingKey === `${booking.id}:${action}`;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Incoming requests"
        title="Booking requests"
        description="Requests for your properties — approve or reject new ones, complete stays once they have started."
      />

      <div className="grid gap-3 sm:grid-cols-[1fr_190px]">
        <SearchInput
          value={searchInput}
          onChange={setSearchInput}
          placeholder="Search by property title, city, or seeker…"
          ariaLabel="Search booking requests"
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
        <OwnerBookingsSkeleton />
      ) : isError ? (
        <ListErrorState
          title="Failed to load booking requests"
          message={getApiErrorMessage(
            error,
            "Failed to load booking requests.",
          )}
          onRetry={() => void refetch()}
        />
      ) : bookings.length === 0 ? (
        <EmptyState
          title={
            hasActiveFilters
              ? "No booking requests match these filters."
              : "No booking requests yet."
          }
          description={
            hasActiveFilters
              ? undefined
              : "When a seeker requests one of your properties, it will show up here."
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
                  <span className="mt-1 block text-xs text-muted-foreground">
                    <span className="block truncate">
                      Seeker:{" "}
                      {personName(booking.seeker) || booking.seeker.email}
                      {booking.seeker.email ? ` · ${booking.seeker.email}` : ""}
                      {booking.seeker.phone ? ` · ${booking.seeker.phone}` : ""}
                    </span>
                    {booking.message && (
                      <span className="mt-0.5 block truncate italic">
                        “{booking.message}”
                      </span>
                    )}
                    {booking.status === BookingStatus.CANCELLED &&
                      booking.cancellationReason && (
                        <span className="mt-0.5 block truncate">
                          Cancelled: {booking.cancellationReason}
                        </span>
                      )}
                  </span>
                }
              >
                <div className="flex flex-wrap gap-2">
                  {booking.status === BookingStatus.PENDING &&
                    (confirming(booking, "approve") ? (
                      <InlineConfirm
                        message="Approve this booking? The property will be marked as rented and other pending requests rejected."
                        confirmLabel="Approve"
                        busy={busyId === booking.id}
                        onConfirm={() => handleRespond(booking, "approve")}
                        onCancel={() => setConfirmingKey(null)}
                      />
                    ) : confirming(booking, "reject") ? (
                      <InlineConfirm
                        message="Reject this booking request?"
                        confirmLabel="Reject"
                        busy={busyId === booking.id}
                        onConfirm={() => handleRespond(booking, "reject")}
                        onCancel={() => setConfirmingKey(null)}
                      />
                    ) : (
                      <>
                        <Button
                          type="button"
                          size="sm"
                          onClick={() =>
                            setConfirmingKey(`${booking.id}:approve`)
                          }
                          className="rounded-lg bg-[#176b5b] px-3 text-white hover:bg-[#12594c]"
                        >
                          <CheckCircle2 aria-hidden="true" className="size-4" />
                          Approve
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            setConfirmingKey(`${booking.id}:reject`)
                          }
                          className="rounded-lg px-3 text-red-600 hover:text-red-700"
                        >
                          <XCircle aria-hidden="true" className="size-4" />
                          Reject
                        </Button>
                      </>
                    ))}

                  {canCompleteBooking(booking) &&
                    (confirming(booking, "complete") ? (
                      <InlineConfirm
                        message="Mark this stay as completed? The property becomes available again."
                        confirmLabel="Complete"
                        busy={busyId === booking.id}
                        onConfirm={() => handleComplete(booking)}
                        onCancel={() => setConfirmingKey(null)}
                      />
                    ) : (
                      <Button
                        type="button"
                        size="sm"
                        onClick={() =>
                          setConfirmingKey(`${booking.id}:complete`)
                        }
                        className="rounded-lg bg-[#176b5b] px-3 text-white hover:bg-[#12594c]"
                      >
                        <CheckCircle2 aria-hidden="true" className="size-4" />
                        Complete stay
                      </Button>
                    ))}

                  {booking.status !== BookingStatus.PENDING &&
                    canCancelBooking(booking) && (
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
                  {booking.status === BookingStatus.PENDING &&
                    canCancelBooking(booking) &&
                    !confirming(booking, "approve") &&
                    !confirming(booking, "reject") && (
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
                  <ReportButton
                    targets={{
                      bookingId: booking.id,
                      reportedUserId: booking.seeker.id,
                    }}
                    targetLabel={`the booking for “${booking.property.title}” with ${personName(booking.seeker) || booking.seeker.email}`}
                    className="rounded-lg px-3"
                  />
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
    </div>
  );
}

export function OwnerBookingsSkeleton() {
  return (
    <div className="space-y-3" aria-busy="true">
      <span className="sr-only">Loading booking requests…</span>
      {["a", "b", "c"].map((key) => (
        <Skeleton key={key} className="h-[96px] rounded-2xl" />
      ))}
    </div>
  );
}
