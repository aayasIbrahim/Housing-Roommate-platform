import { DashboardPlaceholder } from "@/components/dashboard";

export default function AdminPaymentsPage() {
  return (
    <DashboardPlaceholder
      title="Payments"
      endpoint="GET /api/v1/payments/admin/all"
    />
  );
}
