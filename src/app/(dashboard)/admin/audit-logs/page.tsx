import { DashboardPlaceholder } from "@/components/dashboard";

export default function AdminAuditLogsPage() {
  return (
    <DashboardPlaceholder
      title="Audit Logs"
      endpoint="GET /api/v1/admin/audit-logs"
    />
  );
}
