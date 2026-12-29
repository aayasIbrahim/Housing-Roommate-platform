import { Suspense } from "react";

import {
  SeekerProperties,
  SeekerPropertiesSkeleton,
} from "@/components/modules/property";

/**
 * `SeekerProperties` reads `useSearchParams()` (URL-driven filters), which
 * Next.js requires to sit inside a <Suspense> boundary — during
 * prerendering the boundary shows the skeleton and the content streams in
 * on the client.
 */
export default function SeekerPropertiesPage() {
  return (
    <Suspense fallback={<SeekerPropertiesSkeleton />}>
      <SeekerProperties />
    </Suspense>
  );
}
