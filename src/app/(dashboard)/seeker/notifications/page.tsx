import { Suspense } from "react";

import {
  NotificationsList,
  NotificationsSkeleton,
} from "@/components/modules/notification";

/**
 * `NotificationsList` reads `useSearchParams()` (URL-driven filters), which
 * Next.js requires to sit inside a <Suspense> boundary — during
 * prerendering the boundary shows the skeleton and the content streams in
 * on the client.
 */
export default function SeekerNotificationsPage() {
  return (
    <Suspense fallback={<NotificationsSkeleton />}>
      <NotificationsList mode="my" />
    </Suspense>
  );
}
