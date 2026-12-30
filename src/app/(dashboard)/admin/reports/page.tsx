import { Suspense } from "react";

import { ReportsList, ReportsSkeleton } from "@/components/modules/report";

/**
 * `ReportsList` reads `useSearchParams()` (URL-driven filters), which
 * Next.js requires to sit inside a <Suspense> boundary — during
 * prerendering the boundary shows the skeleton and the content streams in
 * on the client. Admin mode reads GET /reports/admin/all.
 */
export default function AdminReportsPage() {
  return (
    <Suspense fallback={<ReportsSkeleton />}>
      <ReportsList mode="admin" />
    </Suspense>
  );
}
