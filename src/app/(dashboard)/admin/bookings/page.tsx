import { Suspense } from "react";

import { AdminBookings, AdminBookingsSkeleton } from "@/components/admin";

/**
 * `AdminBookings` reads `useSearchParams()` (URL-driven filters), which
 * Next.js requires to sit inside a <Suspense> boundary — during
 * prerendering the boundary shows the skeleton and the content streams in
 * on the client.
 */
export default function AdminBookingsPage() {
  return (
    <Suspense fallback={<AdminBookingsSkeleton />}>
      <AdminBookings />
    </Suspense>
  );
}
