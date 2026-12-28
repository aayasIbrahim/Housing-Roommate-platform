import { DashboardPlaceholder } from "@/components/dashboard";

export default function AdminConversationsPage() {
  return (
    <DashboardPlaceholder
      title="Conversations"
      endpoint="GET /api/v1/conversations/admin/all"
    />
  );
}
