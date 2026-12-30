import { Suspense } from "react";

import {
  SeekerBookings,
  SeekerBookingsSkeleton,
} from "@/components/modules/booking";

/**
 * `SeekerBookings` reads `useSearchParams()` (URL-driven filters), which
 * Next.js requires to sit inside a <Suspense> boundary — during
 * prerendering the boundary shows the skeleton and the content streams in
 * on the client.
 */
export default function SeekerBookingsPage() {
  return (
    <Suspense fallback={<SeekerBookingsSkeleton />}>
      <SeekerBookings />
    </Suspense>
  );
}
