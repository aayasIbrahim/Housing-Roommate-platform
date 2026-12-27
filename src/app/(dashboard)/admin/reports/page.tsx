import { DashboardPlaceholder } from "@/components/dashboard";

export default function AdminReportsPage() {
  return (
    <DashboardPlaceholder
      title="Reports"
      endpoint="GET /api/v1/reports/admin/all"
    />
  );
}
