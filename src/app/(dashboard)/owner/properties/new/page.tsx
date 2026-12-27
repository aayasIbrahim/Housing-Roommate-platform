import { DashboardPlaceholder } from "@/components/dashboard";

export default function OwnerNewPropertyPage() {
  return (
    <DashboardPlaceholder
      title="Add Property"
      endpoint="POST /api/v1/properties"
    />
  );
}
