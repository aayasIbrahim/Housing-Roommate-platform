import { DashboardPlaceholder } from "@/components/dashboard";

export default function AdminProfilesPage() {
  return (
    <DashboardPlaceholder
      title="Profiles"
      endpoint="GET /api/v1/profiles/admin/all"
    />
  );
}
