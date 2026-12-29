import apiClient from "@/lib/apiClient";
import type {
  ApiResponse,
  CreatePropertyPayload,
  Property,
  PropertyImage,
  PropertyListQuery,
  ReviewPropertyPayload,
  UpdatePropertyImagePayload,
  UpdatePropertyPayload,
} from "@/types";

// Every function mirrors a route in the backend's
// src/app/module/property/property.route.ts (mounted at /api/v1/properties).

function toQuery(query?: PropertyListQuery) {
  if (!query) return undefined;
  return Object.fromEntries(
    Object.entries(query)
      .filter(([, value]) => value !== undefined && value !== "")
      .map(([key, value]) => [
        key,
        typeof value === "number" ? String(value) : value,
      ]),
  );
}

/** GET /properties — public listings only (PUBLISHED); supports ?city=&minRent=&maxRent=&propertyType=&searchTerm=. */
export function getPublicProperties(query?: PropertyListQuery) {
  return apiClient<ApiResponse<Property[]>>("/properties", {
    query: toQuery(query),
  });
}

/** GET /properties/my — the signed-in OWNER's listings across every status (supports ?status=). */
export function getMyProperties(query?: PropertyListQuery) {
  return apiClient<ApiResponse<Property[]>>("/properties/my", {
    query: toQuery(query),
  });
}

/** GET /properties/admin/all — ADMIN only; supports ?status=PENDING_REVIEW&searchTerm=. */
export function getAdminProperties(query?: PropertyListQuery) {
  return apiClient<ApiResponse<Property[]>>("/properties/admin/all", {
    query: toQuery(query),
  });
}

/** GET /properties/:id — public for PUBLISHED listings; owner/admin otherwise. */
export function getPropertyById(id: string) {
  return apiClient<ApiResponse<Property>>(`/properties/${id}`);
}

/**
 * POST /properties — OWNER only. Multipart: the payload goes as a JSON
 * string in the `data` field and each photo under `images` (max 10,
 * JPEG/PNG/WEBP). The listing starts as DRAFT.
 */
export function createProperty(
  payload: CreatePropertyPayload,
  images?: File[],
) {
  const formData = new FormData();
  formData.append("data", JSON.stringify(payload));
  for (const file of images ?? []) {
    formData.append("images", file);
  }
  return apiClient<ApiResponse<Property>>("/properties", {
    method: "POST",
    body: formData,
  });
}

/** PATCH /properties/:id — OWNER only; only DRAFT/REJECTED/PAUSED listings are editable. */
export function updateProperty(id: string, payload: UpdatePropertyPayload) {
  return apiClient<ApiResponse<Property>>(`/properties/${id}`, {
    method: "PATCH",
    body: payload,
  });
}

/** DELETE /properties/:id — OWNER only; hard-deletes DRAFT listings (others must be archived). */
export function deleteProperty(id: string) {
  return apiClient<ApiResponse<null>>(`/properties/${id}`, {
    method: "DELETE",
  });
}

/** POST /properties/:id/submit-for-review — OWNER only; DRAFT/REJECTED with at least one photo. */
export function submitPropertyForReview(id: string) {
  return apiClient<ApiResponse<Property>>(
    `/properties/${id}/submit-for-review`,
    { method: "POST" },
  );
}

/** POST /properties/:id/pause — OWNER only; hides a PUBLISHED listing. */
export function pauseProperty(id: string) {
  return apiClient<ApiResponse<Property>>(`/properties/${id}/pause`, {
    method: "POST",
  });
}

/** POST /properties/:id/resume — OWNER only; makes a PAUSED listing live again. */
export function resumeProperty(id: string) {
  return apiClient<ApiResponse<Property>>(`/properties/${id}/resume`, {
    method: "POST",
  });
}

/** POST /properties/:id/archive — OWNER only; permanently archives (except RENTED). */
export function archiveProperty(id: string) {
  return apiClient<ApiResponse<Property>>(`/properties/${id}/archive`, {
    method: "POST",
  });
}

/** PATCH /properties/:id/review — ADMIN approves (PUBLISHED) or rejects with a reason. */
export function reviewProperty(id: string, payload: ReviewPropertyPayload) {
  return apiClient<ApiResponse<Property>>(`/properties/${id}/review`, {
    method: "PATCH",
    body: payload,
  });
}

/**
 * POST /properties/:id/images — OWNER only, editable statuses only.
 * Multipart `images` files (max 10) plus an optional shared `altText`.
 */
export function addPropertyImages(id: string, files: File[], altText?: string) {
  const formData = new FormData();
  if (altText) formData.append("altText", altText);
  for (const file of files) formData.append("images", file);
  return apiClient<ApiResponse<PropertyImage[]>>(`/properties/${id}/images`, {
    method: "POST",
    body: formData,
  });
}

/** PATCH /properties/:id/images/:imageId — OWNER only; alt text, cover photo (isPrimary) or order. */
export function updatePropertyImage(
  propertyId: string,
  imageId: string,
  payload: UpdatePropertyImagePayload,
) {
  return apiClient<ApiResponse<PropertyImage>>(
    `/properties/${propertyId}/images/${imageId}`,
    { method: "PATCH", body: payload },
  );
}

/** DELETE /properties/:id/images/:imageId — OWNER only, editable statuses only. */
export function removePropertyImage(propertyId: string, imageId: string) {
  return apiClient<ApiResponse<null>>(
    `/properties/${propertyId}/images/${imageId}`,
    { method: "DELETE" },
  );
}
