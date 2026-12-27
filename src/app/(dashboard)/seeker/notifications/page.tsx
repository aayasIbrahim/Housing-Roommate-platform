import { DashboardPlaceholder } from "@/components/dashboard";

export default function SeekerNotificationsPage() {
  return (
    <DashboardPlaceholder
      title="Notifications"
      endpoint="GET /api/v1/notifications/my"
    />
  );
}
