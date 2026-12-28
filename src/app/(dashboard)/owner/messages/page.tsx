import { DashboardPlaceholder } from "@/components/dashboard";

export default function OwnerMessagesPage() {
  return (
    <DashboardPlaceholder
      title="Messages"
      endpoint="GET /api/v1/conversations/my"
    />
  );
}
