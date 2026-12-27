import { DashboardPlaceholder } from "@/components/dashboard";

export default function SeekerReportsPage() {
  return (
    <DashboardPlaceholder
      title="My Reports"
      endpoint="GET /api/v1/reports/my"
    />
  );
}
