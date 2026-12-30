import apiClient from "@/lib/apiClient";
import type {
  ApiResponse,
  Booking,
  BookingListQuery,
  CancelBookingPayload,
  CreateBookingPayload,
  RespondBookingPayload,
} from "@/types";

// Every function mirrors a route in the backend's
// src/app/module/booking/booking.route.ts (mounted at /api/v1/bookings).

function toQuery(query?: BookingListQuery) {
  if (!query) return undefined;
  return Object.fromEntries(
    Object.entries(query)
      .filter(([, value]) => value !== undefined && value !== "")
      .map(([key, value]) => [
        key,
        typeof value === "number" ? String(value) : value,
      ]),
  );
}

/** GET /bookings/my — the signed-in seeker's own bookings (?status=&searchTerm=&page=). */
export function getMyBookings(query?: BookingListQuery) {
  return apiClient<ApiResponse<Booking[]>>("/bookings/my", {
    query: toQuery(query),
  });
}

/** GET /bookings/incoming — booking requests received by the signed-in OWNER. */
export function getIncomingBookings(query?: BookingListQuery) {
  return apiClient<ApiResponse<Booking[]>>("/bookings/incoming", {
    query: toQuery(query),
  });
}

/** GET /bookings/admin/all — ADMIN only (?status=&seekerId=&ownerId=&searchTerm=&page=). */
export function getAdminBookings(query?: BookingListQuery) {
  return apiClient<ApiResponse<Booking[]>>("/bookings/admin/all", {
    query: toQuery(query),
  });
}

/** GET /bookings/:id — seeker, owner, or ADMIN. */
export function getBookingById(id: string) {
  return apiClient<ApiResponse<Booking>>(`/bookings/${id}`);
}

/**
 * POST /bookings — SEEKER/OWNER requests a booking. Rent, deposit and
 * currency are snapshotted server-side from the property.
 */
export function createBooking(payload: CreateBookingPayload) {
  return apiClient<ApiResponse<Booking>>("/bookings", {
    method: "POST",
    body: payload,
  });
}

/** PATCH /bookings/:id/respond — the OWNER approves or rejects a PENDING request. */
export function respondToBooking(id: string, payload: RespondBookingPayload) {
  return apiClient<ApiResponse<Booking>>(`/bookings/${id}/respond`, {
    method: "PATCH",
    body: payload,
  });
}

/**
 * POST /bookings/:id/cancel — the seeker or owner cancels a
 * PENDING/APPROVED booking; ADMIN can cancel any booking (audited).
 */
export function cancelBooking(id: string, payload?: CancelBookingPayload) {
  return apiClient<ApiResponse<Booking>>(`/bookings/${id}/cancel`, {
    method: "POST",
    body: payload ?? {},
  });
}

/** POST /bookings/:id/complete — the OWNER marks a started APPROVED stay completed. */
export function completeBooking(id: string) {
  return apiClient<ApiResponse<Booking>>(`/bookings/${id}/complete`, {
    method: "POST",
    body: {},
  });
}
