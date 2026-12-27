import { DashboardPlaceholder } from "@/components/dashboard";

export default function SeekerMessagesPage() {
  return (
    <DashboardPlaceholder
      title="Messages"
      endpoint="GET /api/v1/conversations/my"
    />
  );
}
