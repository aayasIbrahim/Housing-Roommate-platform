import type { DecimalValue, ListingStatus } from "@/types/admin.types";
import type { Role } from "@/types/user.types";

// Property shapes mirror the backend's
// src/app/module/property/* module (mounted at /api/v1/properties) and
// prisma/schema/property.prisma + enums.prisma. `ListingStatus` lives in
// admin.types.ts (it was needed for the admin overview first).
// Prisma Decimal fields serialize as strings in JSON.

export enum PropertyType {
  APARTMENT = "APARTMENT",
  HOUSE = "HOUSE",
  ROOM = "ROOM",
  STUDIO = "STUDIO",
  SHARED_ROOM = "SHARED_ROOM",
  OTHER = "OTHER",
}

export enum FurnishingStatus {
  FURNISHED = "FURNISHED",
  SEMI_FURNISHED = "SEMI_FURNISHED",
  UNFURNISHED = "UNFURNISHED",
}

export enum RentalPeriod {
  DAILY = "DAILY",
  WEEKLY = "WEEKLY",
  MONTHLY = "MONTHLY",
}

/** Owner summary included by the backend (`propertyInclude.owner`). */
export interface PropertyOwner {
  id: string;
  email: string;
  firstName: string;
  lastName: string | null;
  phone: string | null;
  imageUrl: string | null;
  role: Role;
}

/** Reviewer summary included by the backend (`propertyInclude.reviewedBy`). */
export interface PropertyReviewer {
  id: string;
  email: string;
  firstName: string;
  lastName: string | null;
}

export interface PropertyImage {
  id: string;
  propertyId: string;
  url: string;
  publicId: string | null;
  altText: string | null;
  isPrimary: boolean;
  sortOrder: number;
  createdAt: string;
}

export interface PropertyCounts {
  favorites: number;
  bookings: number;
  reviews: number;
}

export interface Property {
  id: string;
  ownerId: string;
  reviewedById: string | null;
  title: string;
  description: string;
  propertyType: PropertyType;
  furnishing: FurnishingStatus | null;
  status: ListingStatus;
  rejectionReason: string | null;
  addressLine: string;
  city: string;
  region: string | null;
  postalCode: string | null;
  countryCode: string;
  latitude: DecimalValue | null;
  longitude: DecimalValue | null;
  bedrooms: number;
  bathrooms: DecimalValue;
  maxOccupants: number;
  rentAmount: DecimalValue;
  currency: string;
  rentalPeriod: RentalPeriod;
  securityDeposit: DecimalValue | null;
  minimumStay: number | null;
  availableFrom: string | null;
  houseRules: string | null;
  amenities: string[];
  viewsCount: number;
  publishedAt: string | null;
  reviewedAt: string | null;
  createdAt: string;
  updatedAt: string;
  owner: PropertyOwner;
  reviewedBy: PropertyReviewer | null;
  images: PropertyImage[];
  _count: PropertyCounts;
}

/** Mirrors `paginateProperties` sort fields in the backend's property.utils.ts. */
export type PropertySortBy =
  | "createdAt"
  | "updatedAt"
  | "publishedAt"
  | "rentAmount"
  | "availableFrom"
  | "viewsCount";

/**
 * Query params shared by GET /properties (public, PUBLISHED only),
 * GET /properties/my and GET /properties/admin/all (backend
 * `buildPropertyWhere`). `status` only applies to the my/admin lists;
 * `amenities` is a comma-separated list the property must all have.
 */
export interface PropertyListQuery {
  page?: number;
  limit?: number;
  sortBy?: PropertySortBy;
  sortOrder?: "asc" | "desc";
  searchTerm?: string;
  city?: string;
  propertyType?: PropertyType;
  furnishing?: FurnishingStatus;
  rentalPeriod?: RentalPeriod;
  currency?: string;
  bedrooms?: number;
  maxOccupants?: number;
  minRent?: number;
  maxRent?: number;
  /** ISO date; listings with no availableFrom always match. */
  availableFrom?: string;
  amenities?: string;
  /** My/admin lists only. */
  status?: ListingStatus;
}

// Payload types inferred from the Zod schemas in
// "@/validations/property.validation" (which mirror the backend's
// property.validation.ts), re-exported the same way auth payloads are.
export type {
  CreatePropertyPayload,
  PropertyFormValues,
  ReviewPropertyPayload,
  UpdatePropertyImagePayload,
  UpdatePropertyPayload,
} from "@/validations/property.validation";
