import { Suspense } from "react";

import {
  NotificationsList,
  NotificationsSkeleton,
} from "@/components/modules/notification";

/**
 * `NotificationsList mode="admin"` reads `useSearchParams()` (URL-driven
 * filters), which Next.js requires to sit inside a <Suspense> boundary —
 * during prerendering the boundary shows the skeleton and the content
 * streams in on the client. Admin mode reads GET /notifications/admin/all
 * (every user's notifications) instead of the admin's own inbox.
 */
export default function AdminNotificationsPage() {
  return (
    <Suspense fallback={<NotificationsSkeleton />}>
      <NotificationsList mode="admin" />
    </Suspense>
  );
}
