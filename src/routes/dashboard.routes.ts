import { Role } from "@/types";

export const dashboardPathByRole: Record<Role, string> = {
  [Role.ADMIN]: "/admin",
  [Role.SEEKER]: "/seeker",
  [Role.OWNER]: "/owner",
};
