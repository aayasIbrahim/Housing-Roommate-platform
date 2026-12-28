import { DashboardPlaceholder } from "@/components/dashboard";

export default function SeekerProfilePage() {
  return (
    <DashboardPlaceholder
      title="Profile"
      endpoint="GET /api/v1/profiles/me"
    />
  );
}
