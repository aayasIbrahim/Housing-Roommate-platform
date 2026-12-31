import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";

import {
  deleteMyProfile,
  deleteProfileByUserId,
  getAllProfiles,
  getMyProfile,
  getProfileByUserId,
  removeProfileImage,
  updateMyInfo,
  uploadProfileImage,
  upsertMyProfile,
} from "@/api";
import { meQueryKey } from "@/hooks/auth.hook";
import type {
  ApiResponse,
  MeUser,
  ProfileListQuery,
  UpdateMePayload,
  UpsertProfilePayload,
} from "@/types";

export const myProfileQueryKey = ["profiles", "my"] as const;

export const allProfilesQueryKey = (query?: ProfileListQuery) =>
  ["profiles", "admin-all", query ?? {}] as const;

export const profileByUserQueryKey = (userId: string) =>
  ["profiles", "by-user", userId] as const;

function invalidateProfiles(queryClient: QueryClient) {
  // One prefix covers my profile, the admin list and any by-user view.
  // The `me` cache is refreshed too: profile saves can change what the
  // header/sidebar show (name, avatar).
  void queryClient.invalidateQueries({ queryKey: ["profiles"] });
  void queryClient.invalidateQueries({ queryKey: meQueryKey });
}

function cacheMe(queryClient: QueryClient, data: ApiResponse<MeUser>) {
  queryClient.setQueryData(meQueryKey, data);
  invalidateProfiles(queryClient);
}

/** GET /profiles/me — the signed-in user's own profile. */
export function useMyProfile() {
  return useQuery({
    queryKey: myProfileQueryKey,
    queryFn: getMyProfile,
    // A 404 just means "no profile row yet" (e.g. after deleting it);
    // retrying would only spam the API. Callers render an empty form.
    retry: false,
  });
}

/** PUT /profiles/me — create-or-merge the caller's profile fields. */
export function useUpsertMyProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpsertProfilePayload) => upsertMyProfile(payload),
    onSuccess: () => invalidateProfiles(queryClient),
  });
}

/** DELETE /profiles/me — clears the caller's profile (account stays). */
export function useDeleteMyProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteMyProfile,
    onSuccess: () => invalidateProfiles(queryClient),
  });
}

/** GET /profiles/admin/all — ADMIN only; every profile. */
export function useAllProfiles(query?: ProfileListQuery) {
  return useQuery({
    queryKey: allProfilesQueryKey(query),
    queryFn: () => getAllProfiles(query),
    placeholderData: (previous) => previous,
  });
}

/** GET /profiles/:userId — any logged-in user's profile; disabled without an id. */
export function useProfileByUser(userId?: string) {
  return useQuery({
    queryKey: profileByUserQueryKey(userId ?? ""),
    queryFn: () => getProfileByUserId(userId as string),
    enabled: Boolean(userId),
    retry: false,
  });
}

/** DELETE /profiles/:userId — ADMIN removal (audited server-side). */
export function useDeleteProfileByUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) => deleteProfileByUserId(userId),
    onSuccess: () => invalidateProfiles(queryClient),
  });
}

/** PATCH /users/me — account name/phone; caches the fresh `me` response. */
export function useUpdateMyInfo() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateMePayload) => updateMyInfo(payload),
    onSuccess: (data) => cacheMe(queryClient, data),
  });
}

/** POST /users/me/profile-image — avatar upload (multipart `image`). */
export function useUploadProfileImage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (file: File) => uploadProfileImage(file),
    onSuccess: (data) => cacheMe(queryClient, data),
  });
}

/** DELETE /users/me/profile-image — avatar removal. */
export function useRemoveProfileImage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: removeProfileImage,
    onSuccess: (data) => cacheMe(queryClient, data),
  });
}
