import { Suspense } from "react";

import {
  OwnerProperties,
  OwnerPropertiesSkeleton,
} from "@/components/modules/property";

/**
 * `OwnerProperties` reads `useSearchParams()` (URL-driven filters), which
 * Next.js requires to sit inside a <Suspense> boundary — during
 * prerendering the boundary shows the skeleton and the content streams in
 * on the client.
 */
export default function OwnerPropertiesPage() {
  return (
    <Suspense fallback={<OwnerPropertiesSkeleton />}>
      <OwnerProperties />
    </Suspense>
  );
}
