import { Suspense } from "react";

import { PaymentCancel, PaymentsSkeleton } from "@/components/modules/payment";

/**
 * Stripe cancel redirect target (backend STRIPE_CANCEL_URL appends
 * ?payment_id=). Reads `useSearchParams()`, so it sits inside a
 * <Suspense> boundary.
 */
export default function PaymentCancelPage() {
  return (
    <Suspense fallback={<PaymentsSkeleton />}>
      <PaymentCancel />
    </Suspense>
  );
}
