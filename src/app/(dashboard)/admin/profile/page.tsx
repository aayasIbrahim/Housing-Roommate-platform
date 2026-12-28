import { DashboardPlaceholder } from "@/components/dashboard";

export default function AdminProfilePage() {
  return (
    <DashboardPlaceholder
      title="Profile"
      endpoint="GET /api/v1/auth/me"
    />
  );
}
