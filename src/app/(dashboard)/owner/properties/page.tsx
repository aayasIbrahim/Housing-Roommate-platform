import { DashboardPlaceholder } from "@/components/dashboard";

export default function OwnerPropertiesPage() {
  return (
    <DashboardPlaceholder
      title="My Properties"
      endpoint="GET /api/v1/properties/my"
    />
  );
}
