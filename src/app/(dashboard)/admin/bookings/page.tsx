import { DashboardPlaceholder } from "@/components/dashboard";

export default function AdminBookingsPage() {
  return (
    <DashboardPlaceholder
      title="Bookings"
      endpoint="GET /api/v1/bookings/admin/all"
    />
  );
}
