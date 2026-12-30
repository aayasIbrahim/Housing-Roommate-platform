import { Building2, MapPin, Users } from "lucide-react";
import type { ReactNode } from "react";

import { AdminStatusBadge } from "@/components/admin/admin-status-badge";
import {
  formatPropertyDate,
  formatRentAmount,
  RENTAL_PERIOD_LABELS,
} from "@/components/modules/property/property.shared";
import type { Booking } from "@/types";

/** Cover photo: the flagged primary image, else the first one. */
function bookingCoverImage(booking: Booking) {
  return (
    booking.property.images.find((image) => image.isPrimary) ??
    booking.property.images[0]
  );
}

/**
 * One booking row (property thumb + facts + status) shared by the seeker,
 * owner and admin booking lists. Callers supply the people line (`meta`)
 * and their role-specific actions as children.
 */
export function BookingCard({
  booking,
  meta,
  children,
}: {
  booking: Booking;
  /** Extra line under the dates (seeker/owner names, message, …). */
  meta?: ReactNode;
  /** Action buttons rendered on the right. */
  children?: ReactNode;
}) {
  const cover = bookingCoverImage(booking);

  return (
    <li className="flex flex-wrap items-center gap-4 rounded-2xl border border-[#dce5df] bg-white p-4 shadow-sm shadow-[#153b2f]/5">
      <span className="relative block size-16 shrink-0 overflow-hidden rounded-xl bg-[#e6f2ed]">
        {cover ? (
          // eslint-disable-next-line @next/next/no-img-element -- remote Cloudinary URLs, same as the property cards
          <img
            src={cover.url}
            alt={cover.altText ?? booking.property.title}
            className="size-full object-cover"
            loading="lazy"
          />
        ) : (
          <span className="flex size-full items-center justify-center text-[#9db8ab]">
            <Building2 aria-hidden="true" className="size-6" />
          </span>
        )}
      </span>

      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-2">
          <span className="truncate text-sm font-semibold text-[#172a25]">
            {booking.property.title}
          </span>
          <AdminStatusBadge status={booking.status} />
        </span>
        <span className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <MapPin aria-hidden="true" className="size-3.5 shrink-0" />
            {booking.property.addressLine}, {booking.property.city}
          </span>
          <span>
            {formatPropertyDate(booking.moveInDate)}
            {booking.moveOutDate
              ? ` → ${formatPropertyDate(booking.moveOutDate)}`
              : " · open-ended"}
          </span>
          <span className="inline-flex items-center gap-1">
            <Users aria-hidden="true" className="size-3.5 shrink-0" />
            {booking.occupants} occupant{booking.occupants === 1 ? "" : "s"}
          </span>
          <span>
            {formatRentAmount(booking.rentAmount, booking.currency)} /{" "}
            {RENTAL_PERIOD_LABELS[booking.property.rentalPeriod]}
          </span>
        </span>
        {meta}
      </span>

      {children}
    </li>
  );
}
