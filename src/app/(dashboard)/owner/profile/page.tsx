import { DashboardPlaceholder } from "@/components/dashboard";

export default function OwnerProfilePage() {
  return (
    <DashboardPlaceholder
      title="Profile"
      endpoint="GET /api/v1/profiles/me"
    />
  );
}
