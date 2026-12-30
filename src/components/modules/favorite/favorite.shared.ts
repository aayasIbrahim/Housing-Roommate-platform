import type { FavoriteUser } from "@/types/favorite.types";

export function getFavoriteUserName(
  user: Pick<FavoriteUser, "firstName" | "lastName">,
): string {
  return [user.firstName, user.lastName].filter(Boolean).join(" ").trim();
}

/** "Mar 4" style short date for "favorited on" labels. */
export function formatFavoritedDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
}
