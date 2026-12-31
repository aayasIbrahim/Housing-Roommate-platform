import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";

import {
  createReview,
  deleteReview,
  getAdminReviews,
  getMyReviews,
  getPropertyRatingSummary,
  getPropertyReviews,
  getPublicReviews,
  getReviewById,
  moderateReview,
  respondToReview,
  updateReview,
} from "@/api";
import type {
  CreateReviewPayload,
  ModerateReviewPayload,
  RespondReviewPayload,
  ReviewListQuery,
  UpdateReviewPayload,
} from "@/types";

export const myReviewsQueryKey = (query?: ReviewListQuery) =>
  ["reviews", "my", query ?? {}] as const;

export const adminReviewsQueryKey = (query?: ReviewListQuery) =>
  ["reviews", "admin-all", query ?? {}] as const;

export const publicReviewsQueryKey = (query?: ReviewListQuery) =>
  ["reviews", "public", query ?? {}] as const;

export const propertyReviewsQueryKey = (
  propertyId: string,
  query?: ReviewListQuery,
) => ["reviews", "property", propertyId, query ?? {}] as const;

export const propertyRatingSummaryQueryKey = (propertyId: string) =>
  ["reviews", "property-summary", propertyId] as const;

export const reviewQueryKey = (id: string) =>
  ["reviews", "detail", id] as const;

function invalidateReviews(queryClient: QueryClient, id?: string) {
  // One prefix covers the my/admin/public/property lists, the rating
  // summaries and every detail. Bookings/properties are invalidated too:
  // a new review changes booking.review, and publishing/hiding changes a
  // property's review count and rating summary. Notifications change for
  // the author/owner on create/respond/moderate.
  void queryClient.invalidateQueries({ queryKey: ["reviews"] });
  void queryClient.invalidateQueries({ queryKey: ["bookings"] });
  void queryClient.invalidateQueries({ queryKey: ["properties"] });
  void queryClient.invalidateQueries({ queryKey: ["notifications"] });
  if (id) {
    void queryClient.invalidateQueries({ queryKey: reviewQueryKey(id) });
  }
}

/** GET /reviews/my — reviews written by the signed-in SEEKER/OWNER. */
export function useMyReviews(query?: ReviewListQuery, enabled = true) {
  return useQuery({
    queryKey: myReviewsQueryKey(query),
    queryFn: () => getMyReviews(query),
    enabled,
    placeholderData: (previous) => previous,
  });
}

/** GET /reviews/admin/all — ADMIN only (moderation queue included). */
export function useAdminReviews(query?: ReviewListQuery, enabled = true) {
  return useQuery({
    queryKey: adminReviewsQueryKey(query),
    queryFn: () => getAdminReviews(query),
    enabled,
    placeholderData: (previous) => previous,
  });
}

/** GET /reviews — public feed of PUBLISHED reviews. */
export function usePublicReviews(query?: ReviewListQuery, enabled = true) {
  return useQuery({
    queryKey: publicReviewsQueryKey(query),
    queryFn: () => getPublicReviews(query),
    enabled,
    placeholderData: (previous) => previous,
  });
}

/** GET /reviews/property/:propertyId — a property's PUBLISHED reviews. */
export function usePropertyReviews(
  propertyId?: string,
  query?: ReviewListQuery,
) {
  return useQuery({
    queryKey: propertyReviewsQueryKey(propertyId ?? "", query),
    queryFn: () => getPropertyReviews(propertyId as string, query),
    enabled: Boolean(propertyId),
    placeholderData: (previous) => previous,
  });
}

/** GET /reviews/property/:propertyId/summary — published-rating aggregate. */
export function usePropertyRatingSummary(propertyId?: string) {
  return useQuery({
    queryKey: propertyRatingSummaryQueryKey(propertyId ?? ""),
    queryFn: () => getPropertyRatingSummary(propertyId as string),
    enabled: Boolean(propertyId),
  });
}

/** GET /reviews/:id — published for everyone; otherwise author/owner/ADMIN. */
export function useReview(id?: string) {
  return useQuery({
    queryKey: reviewQueryKey(id ?? ""),
    queryFn: () => getReviewById(id as string),
    enabled: Boolean(id),
  });
}

/** POST /reviews — review a COMPLETED booking (starts PENDING moderation). */
export function useCreateReview() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateReviewPayload) => createReview(payload),
    onSuccess: (data) => invalidateReviews(queryClient, data.data.id),
  });
}

/** PATCH /reviews/:id — the author edits a PENDING review. */
export function useUpdateReview() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateReviewPayload;
    }) => updateReview(id, payload),
    onSuccess: (_data, { id }) => invalidateReviews(queryClient, id),
  });
}

/** DELETE /reviews/:id — the author deletes a PENDING review. */
export function useDeleteReview() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteReview(id),
    onSuccess: (_data, id) => invalidateReviews(queryClient, id),
  });
}

/** PATCH /reviews/:id/respond — the property OWNER replies to a published review. */
export function useRespondToReview() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: RespondReviewPayload;
    }) => respondToReview(id, payload),
    onSuccess: (_data, { id }) => invalidateReviews(queryClient, id),
  });
}

/** PATCH /reviews/:id/moderate — ADMIN publishes or hides a PENDING review. */
export function useModerateReview() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: ModerateReviewPayload;
    }) => moderateReview(id, payload),
    onSuccess: (_data, { id }) => invalidateReviews(queryClient, id),
  });
}
