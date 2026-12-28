import { DashboardPlaceholder } from "@/components/dashboard";

export default function OwnerReportsPage() {
  return (
    <DashboardPlaceholder
      title="My Reports"
      endpoint="GET /api/v1/reports/my"
    />
  );
}
