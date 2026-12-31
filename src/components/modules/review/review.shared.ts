import { statusLabel } from "@/components/admin/admin.shared";
import { ReviewStatus } from "@/types/admin.types";
import type { Review } from "@/types";

/** Filter options for the review lists (value = backend `ReviewStatus`). */
export const REVIEW_STATUS_OPTIONS: { value: ReviewStatus; label: string }[] =
  Object.values(ReviewStatus).map((status) => ({
    value: status,
    label: statusLabel(status),
  }));

/** Minimum-rating filter options for the admin/public lists. */
export const RATING_MIN_OPTIONS: { value: string; label: string }[] = [
  { value: "", label: "Any rating" },
  { value: "4", label: "4★ & up" },
  { value: "3", label: "3★ & up" },
  { value: "2", label: "2★ & up" },
  { value: "1", label: "1★ & up" },
];

/** The author can edit/delete only while the review is still PENDING. */
export function canEditReview(review: Review): boolean {
  return review.status === ReviewStatus.PENDING;
}

export function canDeleteReview(review: Review): boolean {
  return review.status === ReviewStatus.PENDING;
}

/** ADMIN moderation acts on the PENDING queue only (publish or hide). */
export function canModerateReview(review: Review): boolean {
  return review.status === ReviewStatus.PENDING;
}

/** The property owner can respond publicly once a review is PUBLISHED. */
export function canRespondToReview(review: Review): boolean {
  return review.status === ReviewStatus.PUBLISHED;
}
