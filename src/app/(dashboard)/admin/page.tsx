import { DashboardOverview } from "@/components/dashboard";
import { Role } from "@/types";

export default function AdminOverviewPage() {
  return <DashboardOverview role={Role.ADMIN} />;
}
