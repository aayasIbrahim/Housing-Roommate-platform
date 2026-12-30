import type {
  BookingStatus,
  DecimalValue,
  ListingStatus,
  ReviewStatus,
} from "@/types/admin.types";
import type {
  FurnishingStatus,
  PropertyImage,
  PropertyType,
  RentalPeriod,
} from "@/types/property.types";
import type { Role } from "@/types/user.types";

// Booking shapes mirror the backend's
// src/app/module/booking/* module (mounted at /api/v1/bookings),
// bookingInclude in booking.utils.ts and prisma/schema/marketplace.prisma.
// `BookingStatus` lives in admin.types.ts (needed for the admin overview
// first). Prisma Decimal fields serialize as strings in JSON.

/** Person summary included by the backend (`bookingUserSelect`). */
export interface BookingPerson {
  id: string;
  email: string;
  firstName: string;
  lastName: string | null;
  phone: string | null;
  imageUrl: string | null;
  role: Role;
}

/** Property summary included by the backend (`bookingInclude.property`). */
export interface BookingProperty {
  id: string;
  title: string;
  propertyType: PropertyType;
  furnishing: FurnishingStatus | null;
  status: ListingStatus;
  addressLine: string;
  city: string;
  region: string | null;
  countryCode: string;
  bedrooms: number;
  bathrooms: DecimalValue;
  maxOccupants: number;
  rentAmount: DecimalValue;
  currency: string;
  rentalPeriod: RentalPeriod;
  availableFrom: string | null;
  images: PropertyImage[];
}

/** The seeker's review of this booking, once the stay is completed. */
export interface BookingReview {
  id: string;
  rating: number;
  comment: string | null;
  status: ReviewStatus;
  createdAt: string;
}

/** One booking row as returned by every booking list/detail endpoint. */
export interface Booking {
  id: string;
  propertyId: string;
  seekerId: string;
  ownerId: string;
  status: BookingStatus;
  moveInDate: string;
  moveOutDate: string | null;
  occupants: number;
  message: string | null;
  rentAmount: DecimalValue;
  securityDeposit: DecimalValue | null;
  currency: string;
  respondedAt: string | null;
  cancelledAt: string | null;
  completedAt: string | null;
  cancellationReason: string | null;
  createdAt: string;
  updatedAt: string;
  seeker: BookingPerson;
  owner: BookingPerson;
  property: BookingProperty;
  review: BookingReview | null;
  _count: {
    payments: number;
  };
}

/** Mirrors `paginateBookings` sort fields in the backend's booking.utils.ts. */
export type BookingSortBy =
  | "createdAt"
  | "updatedAt"
  | "moveInDate"
  | "moveOutDate"
  | "respondedAt"
  | "rentAmount";

/**
 * Query params shared by GET /bookings/my, /bookings/incoming and
 * /bookings/admin/all (backend `buildBookingWhere`). `seekerId`/`ownerId`
 * are only honoured on the admin list.
 */
export interface BookingListQuery {
  page?: number;
  limit?: number;
  sortBy?: BookingSortBy;
  sortOrder?: "asc" | "desc";
  status?: BookingStatus;
  searchTerm?: string;
  propertyId?: string;
  /** Admin list only. */
  seekerId?: string;
  /** Admin list only. */
  ownerId?: string;
  /** ISO dates bounding the move-in window. */
  moveInFrom?: string;
  moveInTo?: string;
}

// Payload types inferred from the Zod schemas in
// "@/validations/booking.validation" (which mirror the backend's
// booking.validation.ts), re-exported the same way property payloads are.
export type {
  BookingFormValues,
  CancelBookingPayload,
  CreateBookingPayload,
  RespondBookingPayload,
} from "@/validations/booking.validation";
