import { z } from "zod";

import { ReviewStatus } from "@/types/admin.types";

// Mirrors the backend's review.validation.ts (mounted at /api/v1/reviews).
// A review is written against a COMPLETED booking (one per booking,
// server-enforced); the property/author are derived from that booking.

const ratingSchema = z
  .number({ error: "Rating is required" })
  .int("Rating must be a whole number")
  .min(1, "Rating must be at least 1")
  .max(5, "Rating must be at most 5");

/** POST /reviews payload (seeker reviews their own completed booking). */
export const createReviewSchema = z.object({
  bookingId: z.uuid({ error: "A valid bookingId is required" }),
  rating: ratingSchema,
  comment: z.string().trim().max(2000).optional(),
});

export type CreateReviewPayload = z.infer<typeof createReviewSchema>;

/** PATCH /reviews/:id payload — author edits a PENDING review only. */
export const updateReviewSchema = z
  .object({
    rating: ratingSchema.optional(),
    comment: z.string().trim().max(2000).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Provide at least one field to update",
  });

export type UpdateReviewPayload = z.infer<typeof updateReviewSchema>;

/** PATCH /reviews/:id/respond payload (property owner, published reviews). */
export const respondReviewSchema = z.object({
  ownerResponse: z
    .string({ error: "Owner response is required" })
    .trim()
    .min(1, "Owner response is required")
    .max(2000),
});

export type RespondReviewPayload = z.infer<typeof respondReviewSchema>;

/** PATCH /reviews/:id/moderate payload (ADMIN, PENDING reviews only). */
export const moderateReviewSchema = z.object({
  status: z.enum([ReviewStatus.PUBLISHED, ReviewStatus.HIDDEN], {
    error: "Status must be PUBLISHED or HIDDEN",
  }),
});

export type ModerateReviewPayload = z.infer<typeof moderateReviewSchema>;

// --- Form variants (rating stays a number for the star picker) ---

/** Write/edit review dialog form: star rating + optional comment. */
export const reviewFormSchema = z.object({
  rating: ratingSchema,
  comment: z.string().trim().max(2000),
});

export type ReviewFormValues = z.infer<typeof reviewFormSchema>;
