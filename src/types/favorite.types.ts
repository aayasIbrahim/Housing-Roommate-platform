import type { DecimalValue, ListingStatus } from "@/types/admin.types";
import type {
  FurnishingStatus,
  PropertyImage,
  PropertyType,
  RentalPeriod,
} from "@/types/property.types";
import type { Role } from "@/types/user.types";

// Favorite shapes mirror the backend's
// src/app/module/favorite/* module (mounted at /api/v1/favorites)
// and prisma/schema/marketplace.prisma (`Favorite` model, unique per
// user+property). The include (`favoriteInclude` in favorite.utils.ts)
// returns a trimmed property summary — enough for a favorites card, less
// than the full Property shape.

/** Favoriting-user summary included by the backend (`favoriteInclude.user`). */
export interface FavoriteUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string | null;
  imageUrl: string | null;
  role: Role;
}

/** Property owner summary inside a favorite's property (`favoriteInclude.property.owner`). */
export interface FavoritePropertyOwner {
  id: string;
  firstName: string;
  lastName: string | null;
  imageUrl: string | null;
}

/** Property summary on a favorite (backend `favoriteInclude.property`). */
export interface FavoriteProperty {
  id: string;
  title: string;
  city: string;
  region: string | null;
  propertyType: PropertyType;
  furnishing: FurnishingStatus | null;
  status: ListingStatus;
  rentAmount: DecimalValue;
  currency: string;
  rentalPeriod: RentalPeriod;
  bedrooms: number;
  bathrooms: DecimalValue;
  maxOccupants: number;
  availableFrom: string | null;
  ownerId: string;
  owner: FavoritePropertyOwner;
  /** At most one image (the primary one first). */
  images: PropertyImage[];
  _count: {
    favorites: number;
    reviews: number;
  };
}

export interface Favorite {
  id: string;
  userId: string;
  propertyId: string;
  createdAt: string;
  user: FavoriteUser;
  property: FavoriteProperty;
}

/** GET /favorites/my/check/:propertyId response (backs the heart toggle). */
export interface FavoriteCheck {
  propertyId: string;
  isFavorite: boolean;
  favoriteId: string | null;
  favoritedAt: string | null;
}

/** Mirrors `paginateFavorites` sort fields (only `createdAt`). */
export type FavoriteSortBy = "createdAt";

/**
 * Query params shared by GET /favorites/my and GET /favorites/admin/all
 * (backend `buildFavoriteWhere`). `userId` is effectively an admin-list
 * filter (on /my it just narrows your own favorites further).
 */
export interface FavoriteListQuery {
  page?: number;
  limit?: number;
  sortBy?: FavoriteSortBy;
  sortOrder?: "asc" | "desc";
  /** Matches property title, city or address line. */
  searchTerm?: string;
  propertyId?: string;
  /** Admin list only. */
  userId?: string;
  propertyType?: PropertyType;
  /** Property listing status (e.g. only still-PUBLISHED favorites). */
  status?: ListingStatus;
  city?: string;
}

// Payload type inferred from the Zod schema in
// "@/validations/favorite.validation" (which mirrors the backend's
// favorite.validation.ts), re-exported the same way booking payloads are.
export type { CreateFavoritePayload } from "@/validations/favorite.validation";
