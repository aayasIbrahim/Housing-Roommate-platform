import type { Role, User } from "@/types";

/** "ADMIN" -> "Admin", "SEEKER" -> "Seeker", "OWNER" -> "Owner" */
export function formatRoleLabel(role: Role): string {
  return role.charAt(0) + role.slice(1).toLowerCase();
}

export function getUserDisplayName(user: Pick<User, "firstName" | "lastName">): string {
  return [user.firstName, user.lastName].filter(Boolean).join(" ").trim();
}

export function getUserInitials(
  user: Pick<User, "firstName" | "lastName" | "email">,
): string {
  const initials = `${user.firstName?.charAt(0) ?? ""}${user.lastName?.charAt(0) ?? ""}`;
  return (initials || user.email.charAt(0)).toUpperCase();
}
