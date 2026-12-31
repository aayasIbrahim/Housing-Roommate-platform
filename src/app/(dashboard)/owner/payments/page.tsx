import { Suspense } from "react";

import { PaymentsList, PaymentsSkeleton } from "@/components/modules/payment";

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
