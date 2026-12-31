import { Suspense } from "react";

import { ReviewsList, ReviewsSkeleton } from "@/components/modules/review";

// Auth-gated dashboard route: the client-fetched list has no static shell to
// validate for instant navigation, so it opts out (same as the [id] pages).
export const instant = false;

/**
 * `ReviewsList` reads `useSearchParams()` (URL-driven filters), which
 * Next.js requires to sit inside a <Suspense> boundary — during
 * prerendering the boundary shows the skeleton and the content streams in
 * on the client.
 */
export default function AdminReviewsPage() {
  return (
    <Suspense fallback={<ReviewsSkeleton />}>
      <ReviewsList variant="admin" />
    </Suspense>
  );
}
