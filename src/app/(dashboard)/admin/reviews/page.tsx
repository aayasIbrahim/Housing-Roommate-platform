import { DashboardPlaceholder } from "@/components/dashboard";

export default function AdminReviewsPage() {
  return (
    <DashboardPlaceholder
      title="Reviews"
      endpoint="GET /api/v1/reviews/admin/all"
    />
  );
}
