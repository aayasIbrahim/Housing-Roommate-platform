import { DashboardPlaceholder } from "@/components/dashboard";

export default function SeekerPaymentsPage() {
  return (
    <DashboardPlaceholder
      title="Payments"
      endpoint="GET /api/v1/payments/my"
    />
  );
}
