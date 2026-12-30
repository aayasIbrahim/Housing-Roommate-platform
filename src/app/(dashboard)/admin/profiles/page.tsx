import { Suspense } from "react";

import { ProfilesList, ProfilesSkeleton } from "@/components/modules/profile";

/**
 * `ProfilesList` reads `useSearchParams()` (URL-driven filters), which
 * Next.js requires to sit inside a <Suspense> boundary — during
 * prerendering the boundary shows the skeleton and the content streams in
 * on the client. Reads GET /profiles/admin/all.
 */
export default function AdminProfilesPage() {
  return (
    <Suspense fallback={<ProfilesSkeleton />}>
      <ProfilesList />
    </Suspense>
  );
}
