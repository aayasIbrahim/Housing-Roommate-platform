import { Suspense } from "react";

import { PaymentsList, PaymentsSkeleton } from "@/components/modules/payment";

// Auth-gated dashboard route: the client-fetched list has no static shell to
// validate for instant navigation, so it opts out (same as the [id] pages).
export const instant = false;

/**
 * `PaymentsList` reads `useSearchParams()` (URL-driven filters), which
 * Next.js requires to sit inside a <Suspense> boundary — during
 * prerendering the boundary shows the skeleton and the content streams in
 * on the client.
 */
export default function OwnerPaymentsPage() {
  return (
    <Suspense fallback={<PaymentsSkeleton />}>
      <PaymentsList variant="received" />
    </Suspense>
  );
}
