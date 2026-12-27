import { DashboardPlaceholder } from "@/components/dashboard";

export default function AdminFavoritesPage() {
  return (
    <DashboardPlaceholder
      title="Favorites"
      endpoint="GET /api/v1/favorites/admin/all"
    />
  );
}
