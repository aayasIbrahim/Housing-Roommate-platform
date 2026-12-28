import { DashboardPlaceholder } from "@/components/dashboard";

export default function OwnerReviewsPage() {
  return (
    <DashboardPlaceholder
      title="Reviews"
      endpoint="GET /api/v1/reviews/my"
    />
  );
}
