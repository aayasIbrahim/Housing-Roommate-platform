import { Suspense } from "react";

import {
  OwnerBookings,
  OwnerBookingsSkeleton,
} from "@/components/modules/booking";

/**
 * `OwnerBookings` reads `useSearchParams()` (URL-driven filters), which
 * Next.js requires to sit inside a <Suspense> boundary — during
 * prerendering the boundary shows the skeleton and the content streams in
 * on the client.
 */
export default function OwnerBookingsPage() {
  return (
    <Suspense fallback={<OwnerBookingsSkeleton />}>
      <OwnerBookings />
    </Suspense>
  );
}
