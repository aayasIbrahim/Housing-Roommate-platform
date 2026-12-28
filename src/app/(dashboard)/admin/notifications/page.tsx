import { DashboardPlaceholder } from "@/components/dashboard";

export default function AdminNotificationsPage() {
  return (
    <DashboardPlaceholder
      title="Notifications"
      endpoint="GET /api/v1/notifications/my"
    />
  );
}
