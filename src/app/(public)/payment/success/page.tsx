import { Suspense } from "react";

import { PaymentSuccess, PaymentsSkeleton } from "@/components/modules/payment";

/**
 * Stripe success redirect target (backend STRIPE_SUCCESS_URL appends
 * ?session_id=&payment_id=). Reads `useSearchParams()`, so it sits
 * inside a <Suspense> boundary.
 */
export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<PaymentsSkeleton />}>
      <PaymentSuccess />
    </Suspense>
  );
}
