import { DashboardPlaceholder } from "@/components/dashboard";

export default function SeekerPropertiesPage() {
  return (
    <DashboardPlaceholder
      title="Browse Properties"
      endpoint="GET /api/v1/properties"
    />
  );
}
