import { DashboardPlaceholder } from "@/components/dashboard";

export default function OwnerPaymentsPage() {
  return (
    <DashboardPlaceholder
      title="Received Payments"
      endpoint="GET /api/v1/payments/received"
    />
  );
}
