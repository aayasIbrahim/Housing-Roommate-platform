import { DashboardOverview } from "@/components/dashboard";
import { Role } from "@/types";

export default function OwnerOverviewPage() {
  return <DashboardOverview role={Role.OWNER} />;
}
