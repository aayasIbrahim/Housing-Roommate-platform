import { DashboardPlaceholder } from "@/components/dashboard";

export default function SeekerFavoritesPage() {
  return (
    <DashboardPlaceholder
      title="Favorites"
      endpoint="GET /api/v1/favorites/my"
    />
  );
}
