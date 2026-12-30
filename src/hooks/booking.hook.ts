import {
  useMutation,
  useQuery,
  useQueryClient,
  useSuspenseQuery,
  type QueryClient,
} from "@tanstack/react-query";

import {
  cancelBooking,
  completeBooking,
  createBooking,
  getAdminBookings,
  getBookingById,
  getIncomingBookings,
  getMyBookings,
  respondToBooking,
} from "@/api";
import type {
  BookingListQuery,
  CancelBookingPayload,
  CreateBookingPayload,
  RespondBookingPayload,
} from "@/types";

export const myBookingsQueryKey = (query?: BookingListQuery) =>
  ["bookings", "my", query ?? {}] as const;

export const incomingBookingsQueryKey = (query?: BookingListQuery) =>
  ["bookings", "incoming", query ?? {}] as const;

export const adminBookingsQueryKey = (query?: BookingListQuery) =>
  ["bookings", "admin-all", query ?? {}] as const;

export const bookingQueryKey = (id: string) =>
  ["bookings", "detail", id] as const;

function invalidateBookings(queryClient: QueryClient, id?: string) {
  // One prefix covers the my/incoming/admin lists and every detail.
  // Properties are invalidated too: creating/approving/cancelling a
  // booking changes the listing's booking count and RENTED/PUBLISHED status.
  void queryClient.invalidateQueries({ queryKey: ["bookings"] });
  void queryClient.invalidateQueries({ queryKey: ["properties"] });
  if (id) {
    void queryClient.invalidateQueries({ queryKey: bookingQueryKey(id) });
  }
}

/** GET /bookings/my — the signed-in seeker's own bookings. */
export function useMyBookings(query?: BookingListQuery) {
  return useQuery({
    queryKey: myBookingsQueryKey(query),
    queryFn: () => getMyBookings(query),
    placeholderData: (previous) => previous,
  });
}

/** GET /bookings/incoming — booking requests received by the signed-in OWNER. */
export function useIncomingBookings(query?: BookingListQuery) {
  return useQuery({
    queryKey: incomingBookingsQueryKey(query),
    queryFn: () => getIncomingBookings(query),
    placeholderData: (previous) => previous,
  });
}

/** GET /bookings/admin/all — ADMIN only. */
export function useAdminBookings(query?: BookingListQuery) {
  return useQuery({
    queryKey: adminBookingsQueryKey(query),
    queryFn: () => getAdminBookings(query),
    placeholderData: (previous) => previous,
  });
}

/**
 * Suspense variant of the admin list (same pattern as useAdminUsers): the
 * table throws to the nearest <Suspense>/<QueryErrorBoundary> while
 * loading/erroring, so only the list area suspends. Keeps the previous
 * page on screen while filters change.
 */
export function useSuspenseAdminBookings(query?: BookingListQuery) {
  return useSuspenseQuery({
    queryKey: adminBookingsQueryKey(query),
    queryFn: () => getAdminBookings(query),
  });
}

/** GET /bookings/:id — seeker, owner, or ADMIN; disabled without an id. */
export function useBooking(id?: string) {
  return useQuery({
    queryKey: bookingQueryKey(id ?? ""),
    queryFn: () => getBookingById(id as string),
    enabled: Boolean(id),
  });
}

/** POST /bookings — SEEKER/OWNER requests a booking on a PUBLISHED listing. */
export function useCreateBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateBookingPayload) => createBooking(payload),
    onSuccess: (_data, payload) =>
      invalidateBookings(queryClient, payload.propertyId),
  });
}

/** PATCH /bookings/:id/respond — OWNER approves or rejects a PENDING booking. */
export function useRespondToBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: RespondBookingPayload;
    }) => respondToBooking(id, payload),
    onSuccess: (_data, { id }) => invalidateBookings(queryClient, id),
  });
}

/** POST /bookings/:id/cancel — seeker/owner cancels; ADMIN override is audited server-side. */
export function useCancelBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload?: CancelBookingPayload;
    }) => cancelBooking(id, payload),
    onSuccess: (_data, { id }) => invalidateBookings(queryClient, id),
  });
}

/** POST /bookings/:id/complete — OWNER marks a started APPROVED stay completed. */
export function useCompleteBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => completeBooking(id),
    onSuccess: (_data, id) => invalidateBookings(queryClient, id),
  });
}
