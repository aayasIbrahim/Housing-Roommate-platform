import { Suspense } from "react";

import { AdminUsers, AdminUsersSkeleton } from "@/components/admin";

/**
 * `AdminUsers` reads `useSearchParams()` (URL-driven filters), which Next.js
 * requires to sit inside a <Suspense> boundary — during prerendering the
 * boundary shows the skeleton and the content streams in on the client.
 */
export default function AdminUsersPage() {
  return (
    <Suspense fallback={<AdminUsersSkeleton />}>
      <AdminUsers />
    </Suspense>
  );
}
