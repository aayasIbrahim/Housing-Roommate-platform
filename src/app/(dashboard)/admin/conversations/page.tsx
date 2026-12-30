import { Suspense } from "react";

import {
  ConversationsList,
  ConversationsSkeleton,
} from "@/components/modules/conversation";

/**
 * `ConversationsList` reads `useSearchParams()` (URL-driven filters), which
 * Next.js requires to sit inside a <Suspense> boundary — during
 * prerendering the boundary shows the skeleton and the content streams in
 * on the client. Admin mode reads GET /conversations/admin/all.
 */
export default function AdminConversationsPage() {
  return (
    <Suspense fallback={<ConversationsSkeleton />}>
      <ConversationsList mode="admin" />
    </Suspense>
  );
}
