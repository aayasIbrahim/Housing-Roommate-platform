import { Suspense } from "react";

import { AdminAuditLogs, AdminAuditLogsSkeleton } from "@/components/admin";

/**
 * `AdminAuditLogs` reads `useSearchParams()` (URL-driven filters), which
 * Next.js requires to sit inside a <Suspense> boundary — during
 * prerendering the boundary shows the skeleton and the content streams in
 * on the client.
 */
export default function AdminAuditLogsPage() {
  return (
    <Suspense fallback={<AdminAuditLogsSkeleton />}>
      <AdminAuditLogs />
    </Suspense>
  );
}
