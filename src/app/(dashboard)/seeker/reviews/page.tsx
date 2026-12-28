import { DashboardPlaceholder } from "@/components/dashboard";

export default function SeekerReviewsPage() {
  return (
    <DashboardPlaceholder
      title="My Reviews"
      endpoint="GET /api/v1/reviews/my"
    />
  );
}
