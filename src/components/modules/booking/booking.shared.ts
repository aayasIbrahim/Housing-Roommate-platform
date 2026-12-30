import { statusLabel } from "@/components/admin/admin.shared";
import { BookingStatus } from "@/types/admin.types";
import type { Booking } from "@/types";

/** Filter options for the booking lists (value = backend `BookingStatus`). */
export const BOOKING_STATUS_OPTIONS: { value: BookingStatus; label: string }[] =
  Object.values(BookingStatus).map((status) => ({
    value: status,
    label: statusLabel(status),
  }));

/** A PENDING request whose move-in date has passed gets expired server-side. */
export function isBookingOverdue(booking: Booking): boolean {
  return (
    booking.status === BookingStatus.PENDING &&
    new Date(booking.moveInDate).getTime() < Date.now()
  );
}

function hasStarted(booking: Booking): boolean {
  return new Date(booking.moveInDate).getTime() <= Date.now();
}

/**
 * Seeker/owner cancel: PENDING (not overdue) or APPROVED before the stay
 * starts — mirrors the backend cancel guards.
 */
export function canCancelBooking(booking: Booking): boolean {
  if (booking.status === BookingStatus.PENDING) {
    return !isBookingOverdue(booking);
  }
  if (booking.status === BookingStatus.APPROVED) {
    return !hasStarted(booking);
  }
  return false;
}

/** Admin cancel: an overdue PENDING booking can still be cancelled by an admin. */
export function canAdminCancelBooking(booking: Booking): boolean {
  if (booking.status === BookingStatus.PENDING) return true;
  if (booking.status === BookingStatus.APPROVED) return !hasStarted(booking);
  return false;
}

/** The owner can complete an APPROVED booking once the stay has started. */
export function canCompleteBooking(booking: Booking): boolean {
  return booking.status === BookingStatus.APPROVED && hasStarted(booking);
}
