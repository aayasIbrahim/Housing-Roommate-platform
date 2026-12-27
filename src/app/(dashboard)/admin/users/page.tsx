import { DashboardPlaceholder } from "@/components/dashboard";

export default function AdminUsersPage() {
  return (
    <DashboardPlaceholder
      title="Users"
      endpoint="GET /api/v1/users/admin/all"
    />
  );
}
