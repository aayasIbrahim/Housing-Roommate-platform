import { Suspense } from "react";

import {
  FavoritesList,
  FavoritesSkeleton,
} from "@/components/modules/favorite";

/**
 * `FavoritesList` reads `useSearchParams()` (URL-driven filters), which
 * Next.js requires to sit inside a <Suspense> boundary — during
 * prerendering the boundary shows the skeleton and the content streams in
 * on the client.
 */
export default function SeekerFavoritesPage() {
  return (
    <Suspense fallback={<FavoritesSkeleton />}>
      <FavoritesList mode="my" />
    </Suspense>
  );
}
