import apiClient from "@/lib/apiClient";
import type {
  ApiResponse,
  CreateFavoritePayload,
  Favorite,
  FavoriteCheck,
  FavoriteListQuery,
} from "@/types";

// Every function mirrors a route in the backend's
// src/app/module/favorite/favorite.route.ts
// (mounted at /api/v1/favorites). Favorites are SEEKER/OWNER-only on the
// backend (an ADMIN can list/view them, but not create or remove).

function toQuery(query?: FavoriteListQuery) {
  if (!query) return undefined;
  return Object.fromEntries(
    Object.entries(query).filter(
      ([, value]) => value !== undefined && value !== "",
    ),
  );
}

/** POST /favorites — SEEKER/OWNER favorites a PUBLISHED property (not their own). */
export function addFavorite(payload: CreateFavoritePayload) {
  return apiClient<ApiResponse<Favorite>>("/favorites", {
    method: "POST",
    body: payload,
  });
}

/** GET /favorites/my — the signed-in user's own favorites. */
export function getMyFavorites(query?: FavoriteListQuery) {
  return apiClient<ApiResponse<Favorite[]>>("/favorites/my", {
    query: toQuery(query),
  });
}

/** GET /favorites/my/check/:propertyId — heart state for one property. */
export function checkFavorite(propertyId: string) {
  return apiClient<ApiResponse<FavoriteCheck>>(
    `/favorites/my/check/${propertyId}`,
  );
}

/** GET /favorites/admin/all — ADMIN only; every user's favorites. */
export function getAllFavorites(query?: FavoriteListQuery) {
  return apiClient<ApiResponse<Favorite[]>>("/favorites/admin/all", {
    query: toQuery(query),
  });
}

/** GET /favorites/:id — the favorite's owner or an ADMIN. */
export function getFavoriteById(id: string) {
  return apiClient<ApiResponse<Favorite>>(`/favorites/${id}`);
}

/** DELETE /favorites/:id — the owner removes their favorite by its id. */
export function deleteFavorite(id: string) {
  return apiClient<ApiResponse<null>>(`/favorites/${id}`, {
    method: "DELETE",
  });
}

/** DELETE /favorites/property/:propertyId — heart toggle-off by property. */
export function deleteFavoriteByProperty(propertyId: string) {
  return apiClient<ApiResponse<null>>(`/favorites/property/${propertyId}`, {
    method: "DELETE",
  });
}
