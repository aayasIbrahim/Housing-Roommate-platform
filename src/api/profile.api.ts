import apiClient from "@/lib/apiClient";
import type {
  ApiResponse,
  ProfileListQuery,
  UpsertProfilePayload,
  UserProfileDetails,
} from "@/types";

// Every function mirrors a route in the backend's
// src/app/module/userProfile/userProfile.route.ts
// (mounted at /api/v1/profiles). Account basics (name/phone/avatar) are NOT
// here — they live on the User row, see user.api.ts (PATCH /users/me …).

function toQuery(query?: ProfileListQuery) {
  if (!query) return undefined;
  return Object.fromEntries(
    Object.entries(query)
      .filter(([, value]) => value !== undefined && value !== "")
      // The backend only accepts the literal strings "true"/"false" here.
      .map(([key, value]) => [
        key,
        typeof value === "boolean" ? String(value) : value,
      ]),
  );
}

/** GET /profiles/me — the signed-in user's own profile (404 when deleted/none). */
export function getMyProfile() {
  return apiClient<ApiResponse<UserProfileDetails>>("/profiles/me");
}

/**
 * PUT /profiles/me — upserts the caller's profile. Omitted fields stay
 * untouched; explicit `null` (or "" for text fields) clears a value.
 */
export function upsertMyProfile(payload: UpsertProfilePayload) {
  return apiClient<ApiResponse<UserProfileDetails>>("/profiles/me", {
    method: "PUT",
    body: payload,
  });
}

/** DELETE /profiles/me — deletes the caller's profile row (account stays). */
export function deleteMyProfile() {
  return apiClient<ApiResponse<null>>("/profiles/me", {
    method: "DELETE",
  });
}

/** GET /profiles/admin/all — ADMIN only; browse/search every profile. */
export function getAllProfiles(query?: ProfileListQuery) {
  return apiClient<ApiResponse<UserProfileDetails[]>>("/profiles/admin/all", {
    query: toQuery(query),
  });
}

/** GET /profiles/:userId — any logged-in user's public-facing profile. */
export function getProfileByUserId(userId: string) {
  return apiClient<ApiResponse<UserProfileDetails>>(`/profiles/${userId}`);
}

/** DELETE /profiles/:userId — ADMIN removes a user's profile (audited). */
export function deleteProfileByUserId(userId: string) {
  return apiClient<ApiResponse<null>>(`/profiles/${userId}`, {
    method: "DELETE",
  });
}
