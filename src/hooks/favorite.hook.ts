import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";

import {
  addFavorite,
  checkFavorite,
  deleteFavorite,
  deleteFavoriteByProperty,
  getAllFavorites,
  getFavoriteById,
  getMyFavorites,
} from "@/api";
import type {
  CreateFavoritePayload,
  FavoriteCheck,
  FavoriteListQuery,
} from "@/types";
import type { ApiResponse } from "@/types";

export const myFavoritesQueryKey = (query?: FavoriteListQuery) =>
  ["favorites", "my", query ?? {}] as const;

export const allFavoritesQueryKey = (query?: FavoriteListQuery) =>
  ["favorites", "admin-all", query ?? {}] as const;

export const favoriteQueryKey = (id: string) =>
  ["favorites", "detail", id] as const;

export const favoriteCheckQueryKey = (propertyId: string) =>
  ["favorites", "check", propertyId] as const;

function invalidateFavorites(queryClient: QueryClient, id?: string) {
  // One prefix covers the my/admin lists, checks and details. Properties are
  // invalidated too: a favorite changes the listing's favorites count.
  void queryClient.invalidateQueries({ queryKey: ["favorites"] });
  void queryClient.invalidateQueries({ queryKey: ["properties"] });
  if (id) {
    void queryClient.invalidateQueries({ queryKey: favoriteQueryKey(id) });
  }
}

/** POST /favorites — SEEKER/OWNER adds a PUBLISHED property to favorites. */
export function useAddFavorite() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateFavoritePayload) => addFavorite(payload),
    onSuccess: (_data, payload) =>
      invalidateFavorites(queryClient, payload.propertyId),
  });
}

/** GET /favorites/my — the signed-in user's own favorites. */
export function useMyFavorites(query?: FavoriteListQuery) {
  return useQuery({
    queryKey: myFavoritesQueryKey(query),
    queryFn: () => getMyFavorites(query),
    placeholderData: (previous) => previous,
  });
}

/** GET /favorites/admin/all — ADMIN only; every user's favorites. */
export function useAllFavorites(query?: FavoriteListQuery) {
  return useQuery({
    queryKey: allFavoritesQueryKey(query),
    queryFn: () => getAllFavorites(query),
    placeholderData: (previous) => previous,
  });
}

/**
 * List hook for the favorites screens: `mode="my"` reads the signed-in
 * user's favorites, `mode="admin"` reads everyone's (ADMIN only). One
 * unconditional `useQuery` whose key/fetcher follow the mode, so callers
 * don't pick between two hooks.
 */
export function useFavoriteList(
  mode: "my" | "admin",
  query?: FavoriteListQuery,
) {
  return useQuery({
    queryKey:
      mode === "admin"
        ? allFavoritesQueryKey(query)
        : myFavoritesQueryKey(query),
    queryFn: () =>
      mode === "admin" ? getAllFavorites(query) : getMyFavorites(query),
    placeholderData: (previous) => previous,
  });
}

/** GET /favorites/:id — owner or ADMIN; disabled without an id. */
export function useFavorite(id?: string) {
  return useQuery({
    queryKey: favoriteQueryKey(id ?? ""),
    queryFn: () => getFavoriteById(id as string),
    enabled: Boolean(id),
  });
}

/**
 * GET /favorites/my/check/:propertyId — heart state for one property;
 * disabled without a property id or when `enabled` is off (e.g. ADMINs,
 * who cannot favorite, or the signed-out state).
 */
export function useFavoriteCheck(propertyId?: string, enabled = true) {
  return useQuery({
    queryKey: favoriteCheckQueryKey(propertyId ?? ""),
    queryFn: () => checkFavorite(propertyId as string),
    enabled: Boolean(propertyId) && enabled,
  });
}

/**
 * Optimistic heart flip: writes the expected check result immediately so
 * the icon reacts without waiting for the round-trip. Returns the previous
 * value so callers can roll back on error via `setFavoriteCheck`.
 */
export function setFavoriteCheck(
  queryClient: QueryClient,
  propertyId: string,
  data: ApiResponse<FavoriteCheck> | undefined,
) {
  queryClient.setQueryData(favoriteCheckQueryKey(propertyId), data);
}

/** DELETE /favorites/:id — remove by favorite id; refreshes lists/checks. */
export function useDeleteFavorite() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteFavorite(id),
    onSuccess: (_data, id) => invalidateFavorites(queryClient, id),
  });
}

/** DELETE /favorites/property/:propertyId — heart toggle-off; refreshes lists/checks. */
export function useDeleteFavoriteByProperty() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (propertyId: string) => deleteFavoriteByProperty(propertyId),
    onSuccess: (_data, propertyId) =>
      invalidateFavorites(queryClient, propertyId),
  });
}
