import apiClient from "@/lib/apiClient";
import type { ApiResponse, MeUser, UpdateMePayload } from "@/types";

// Own-account endpoints from the backend's
// src/app/module/user/user.route.ts (mounted at /api/v1/users): the account
// fields on the User row (name, phone, avatar). Admin-only user management
// (list/role/status) already lives in admin.api.ts.

/** PATCH /users/me — update first/middle/last name and/or phone. */
export function updateMyInfo(payload: UpdateMePayload) {
  return apiClient<ApiResponse<MeUser>>("/users/me", {
    method: "PATCH",
    body: payload,
  });
}

/** POST /users/me/profile-image — upload avatar (multipart field `image`). */
export function uploadProfileImage(file: File) {
  const formData = new FormData();
  formData.append("image", file);
  return apiClient<ApiResponse<MeUser>>("/users/me/profile-image", {
    method: "POST",
    body: formData,
  });
}

/** DELETE /users/me/profile-image — remove the caller's avatar. */
export function removeProfileImage() {
  return apiClient<ApiResponse<MeUser>>("/users/me/profile-image", {
    method: "DELETE",
  });
}
