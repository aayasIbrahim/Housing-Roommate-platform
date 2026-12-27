import { DashboardPlaceholder } from "@/components/dashboard";

export default function OwnerBookingsPage() {
  return (
    <DashboardPlaceholder
      title="Booking Requests"
      endpoint="GET /api/v1/bookings/incoming"
    />
  );
}
