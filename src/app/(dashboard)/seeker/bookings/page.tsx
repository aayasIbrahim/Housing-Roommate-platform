import { DashboardPlaceholder } from "@/components/dashboard";

export default function SeekerBookingsPage() {
  return (
    <DashboardPlaceholder
      title="My Bookings"
      endpoint="GET /api/v1/bookings/my"
    />
  );
}
