import { Suspense } from "react";

import { ReportsList, ReportsSkeleton } from "@/components/modules/report";

/**
 * `ReportsList` reads `useSearchParams()` (URL-driven filters), which
 * Next.js requires to sit inside a <Suspense> boundary — during
 * prerendering the boundary shows the skeleton and the content streams in
 * on the client.
 */
export default function SeekerReportsPage() {
  return (
    <Suspense fallback={<ReportsSkeleton />}>
      <ReportsList mode="my" />
    </Suspense>
  );
}
