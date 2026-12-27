import { DashboardPlaceholder } from "@/components/dashboard";

export default function AdminOwnerApplicationsPage() {
  return (
    <DashboardPlaceholder
      title="Owner Applications"
      endpoint="GET /api/v1/owner-applications"
    />
  );
}
