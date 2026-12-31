import apiClient from "@/lib/apiClient";
import type {
  ApiResponse,
  CreateReviewPayload,
  ModerateReviewPayload,
  PropertyRatingSummary,
  RespondReviewPayload,
  Review,
  ReviewListQuery,
  UpdateReviewPayload,
} from "@/types";

// Every function mirrors a route in the backend's
// src/app/module/review/review.route.ts (mounted at /api/v1/reviews).

function toQuery(query?: ReviewListQuery) {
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

/** GET /reviews/my — the signed-in author's own reviews (?status=&searchTerm=&page=). */
export function getMyReviews(query?: ReviewListQuery) {
  return apiClient<ApiResponse<Review[]>>("/reviews/my", {
    query: toQuery(query),
  });
}

/** GET /reviews/admin/all — ADMIN only, incl. the moderation queue (?status=PENDING). */
export function getAdminReviews(query?: ReviewListQuery) {
  return apiClient<ApiResponse<Review[]>>("/reviews/admin/all", {
    query: toQuery(query),
  });
}

/** GET /reviews — public feed of PUBLISHED reviews (?propertyId=&ratingMin=4). */
export function getPublicReviews(query?: ReviewListQuery) {
  return apiClient<ApiResponse<Review[]>>("/reviews", {
    query: toQuery(query),
  });
}

/** GET /reviews/property/:propertyId — a property's PUBLISHED reviews. */
export function getPropertyReviews(
  propertyId: string,
  query?: ReviewListQuery,
) {
  return apiClient<ApiResponse<Review[]>>(`/reviews/property/${propertyId}`, {
    query: toQuery(query),
  });
}

/** GET /reviews/property/:propertyId/summary — rating aggregate (PUBLISHED only). */
export function getPropertyRatingSummary(propertyId: string) {
  return apiClient<ApiResponse<PropertyRatingSummary>>(
    `/reviews/property/${propertyId}/summary`,
  );
}

/** GET /reviews/:id — PUBLISHED for everyone; otherwise author/owner/ADMIN. */
export function getReviewById(id: string) {
  return apiClient<ApiResponse<Review>>(`/reviews/${id}`);
}

/**
 * POST /reviews — SEEKER/OWNER reviews their own COMPLETED booking
 * (one review per booking). Starts as PENDING until an admin moderates it.
 */
export function createReview(payload: CreateReviewPayload) {
  return apiClient<ApiResponse<Review>>("/reviews", {
    method: "POST",
    body: payload,
  });
}

/** PATCH /reviews/:id — the author edits a PENDING review (published = frozen). */
export function updateReview(id: string, payload: UpdateReviewPayload) {
  return apiClient<ApiResponse<Review>>(`/reviews/${id}`, {
    method: "PATCH",
    body: payload,
  });
}

/** DELETE /reviews/:id — the author deletes a PENDING review. */
export function deleteReview(id: string) {
  return apiClient<ApiResponse<null>>(`/reviews/${id}`, {
    method: "DELETE",
  });
}

/** PATCH /reviews/:id/respond — the property OWNER replies publicly (PUBLISHED only). */
export function respondToReview(id: string, payload: RespondReviewPayload) {
  return apiClient<ApiResponse<Review>>(`/reviews/${id}/respond`, {
    method: "PATCH",
    body: payload,
  });
}

/** PATCH /reviews/:id/moderate — ADMIN publishes or hides a PENDING review (audited). */
export function moderateReview(id: string, payload: ModerateReviewPayload) {
  return apiClient<ApiResponse<Review>>(`/reviews/${id}/moderate`, {
    method: "PATCH",
    body: payload,
  });
}
