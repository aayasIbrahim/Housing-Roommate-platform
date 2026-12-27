import { DashboardPlaceholder } from "@/components/dashboard";

export default function SeekerOwnerApplicationPage() {
  return (
    <DashboardPlaceholder
      title="Owner Application"
      endpoint="POST /api/v1/owner-applications/apply"
    />
  );
}
