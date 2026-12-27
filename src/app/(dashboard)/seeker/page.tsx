import { DashboardOverview } from "@/components/dashboard";
import { Role } from "@/types";

export default function SeekerOverviewPage() {
  return <DashboardOverview role={Role.SEEKER} />;
}
