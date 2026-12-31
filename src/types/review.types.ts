import type {
  BookingStatus,
  ListingStatus,
  ReviewStatus,
} from "@/types/admin.types";
import type { PropertyImage, PropertyType } from "@/types/property.types";
import type { Role } from "@/types/user.types";

// Review shapes mirror the backend's
// src/app/module/review/* module (mounted at /api/v1/reviews),
// reviewInclude in review.utils.ts and prisma/schema/marketplace.prisma.
// `ReviewStatus` lives in admin.types.ts (needed for the admin overview
// first).

/** Author summary included by the backend (`reviewInclude.author`). */
export interface ReviewAuthor {
  id: string;
  email: string;
  firstName: string;
  lastName: string | null;
  imageUrl: string | null;
  role: Role;
}

/** Property summary included by the backend (`reviewInclude.property`). */
export interface ReviewPropertySummary {
  id: string;
  title: string;
  city: string;
  propertyType: PropertyType;
  status: ListingStatus;
  ownerId: string;
  images: PropertyImage[];
}

/** Booking summary included by the backend (`reviewInclude.booking`). */
export interface ReviewBookingSummary {
  id: string;
  status: BookingStatus;
  moveInDate: string;
  moveOutDate: string | null;
}

/** One review row as returned by every review list/detail endpoint. */
export interface Review {
  id: string;
  bookingId: string;
  propertyId: string;
  authorId: string;
  rating: number;
  comment: string | null;
  ownerResponse: string | null;
  ownerRespondedAt: string | null;
  status: ReviewStatus;
  createdAt: string;
  updatedAt: string;
  author: ReviewAuthor;
  property: ReviewPropertySummary;
  booking: ReviewBookingSummary;
}

/**
 * GET /reviews/property/:propertyId/summary — aggregate over PUBLISHED
 * reviews only. `averageRating` is null until the first review publishes.
 */
export interface PropertyRatingSummary {
  propertyId: string;
  totalReviews: number;
  averageRating: number | null;
  /** Count per star rating, keyed "1"–"5". */
  distribution: Record<string, number>;
}

/** Mirrors `paginateReviews` sort fields in the backend's review.utils.ts. */
export type ReviewSortBy = "createdAt" | "updatedAt" | "rating";

/**
 * Query params shared by GET /reviews (public feed), /reviews/my,
 * /reviews/admin/all and /reviews/property/:propertyId (backend
 * `buildReviewWhere`). `status` is only honoured on my/admin lists —
 * public/property lists are always PUBLISHED-only server-side.
 */
export interface ReviewListQuery {
  page?: number;
  limit?: number;
  sortBy?: ReviewSortBy;
  sortOrder?: "asc" | "desc";
  status?: ReviewStatus;
  searchTerm?: string;
  propertyId?: string;
  bookingId?: string;
  authorId?: string;
  ratingMin?: number;
  ratingMax?: number;
}

// Payload types inferred from the Zod schemas in
// "@/validations/review.validation" (which mirror the backend's
// review.validation.ts), re-exported the same way booking payloads are.
export type {
  CreateReviewPayload,
  ModerateReviewPayload,
  RespondReviewPayload,
  ReviewFormValues,
  UpdateReviewPayload,
} from "@/validations/review.validation";
