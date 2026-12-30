import type { DecimalValue } from "@/types/admin.types";
import type { PropertyType } from "@/types/property.types";
import type { Role, UserStatus } from "@/types/user.types";

// Profile shapes mirror the backend's
// src/app/module/userProfile/* module (mounted at /api/v1/profiles) and
// prisma/schema/marketplace.prisma (`UserProfile` model) + enums.prisma
// (`Gender`). Account basics (name, phone, avatar) live on the User row and
// are managed by the user module (PATCH /users/me) — see user.api.ts.
// The profile include (`profileInclude`) attaches a trimmed `user` summary.

export enum Gender {
  MALE = "MALE",
  FEMALE = "FEMALE",
  OTHER = "OTHER",
  PREFER_NOT_TO_SAY = "PREFER_NOT_TO_SAY",
}

/** User summary included on a profile (`profileInclude.user`). */
export interface ProfileUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string | null;
  phone: string | null;
  imageUrl: string | null;
  role: Role;
  status: UserStatus;
}

/** A full profile row plus its user summary (GET /profiles/me, /:userId, admin list). */
export interface UserProfileDetails {
  id: string;
  userId: string;
  bio: string | null;
  gender: Gender | null;
  occupation: string | null;
  university: string | null;
  hasPets: boolean | null;
  isSmoker: boolean | null;
  preferredPropertyType: PropertyType | null;
  preferredCity: string | null;
  /** Prisma Decimal fields serialize as strings in JSON. */
  budgetMin: DecimalValue | null;
  budgetMax: DecimalValue | null;
  moveInDate: string | null;
  languages: string[];
  createdAt: string;
  updatedAt: string;
  user: ProfileUser;
}

/** Mirrors `paginateProfiles` sort fields in the backend's userProfile.utils.ts. */
export type ProfileSortBy =
  | "createdAt"
  | "updatedAt"
  | "moveInDate"
  | "budgetMin"
  | "budgetMax";

/**
 * Query params for GET /profiles/admin/all (backend `buildProfileWhere`).
 * Booleans are sent as `?hasPets=true|false` (the backend rejects anything
 * else); `preferredCity` is an exact, case-insensitive match.
 */
export interface ProfileListQuery {
  page?: number;
  limit?: number;
  sortBy?: ProfileSortBy;
  sortOrder?: "asc" | "desc";
  /** Matches bio, occupation, university, preferred city, or user name/email. */
  searchTerm?: string;
  gender?: Gender;
  preferredPropertyType?: PropertyType;
  hasPets?: boolean;
  isSmoker?: boolean;
  preferredCity?: string;
}

// Payload types inferred from the Zod schemas in
// "@/validations/profile.validation" (which mirror the backend's
// userProfile.validation.ts and user.validation.ts), re-exported the same
// way booking payloads are.
export type {
  ProfileFormValues,
  UpdateMeFormValues,
  UpdateMePayload,
  UpsertProfilePayload,
} from "@/validations/profile.validation";
