import { DashboardPlaceholder } from "@/components/dashboard";

export default function AdminPropertiesPage() {
  return (
    <DashboardPlaceholder
      title="Properties"
      endpoint="GET /api/v1/properties/admin/all"
    />
  );
}
