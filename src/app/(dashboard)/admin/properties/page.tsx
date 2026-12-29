import { Suspense } from "react";

import {
  AdminProperties,
  AdminPropertiesSkeleton,
} from "@/components/modules/property";

/**
 * `AdminProperties` reads `useSearchParams()` (URL-driven filters), which
 * Next.js requires to sit inside a <Suspense> boundary — during
 * prerendering the boundary shows the skeleton and the content streams in
 * on the client.
 */
export default function AdminPropertiesPage() {
  return (
    <Suspense fallback={<AdminPropertiesSkeleton />}>
      <AdminProperties />
    </Suspense>
  );
}
