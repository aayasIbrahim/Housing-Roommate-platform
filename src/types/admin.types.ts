import type { OwnerApplicationStatus } from "@/types/owner-application.types";
import type { Role, UserStatus } from "@/types/user.types";

// Admin dashboard shapes mirror the backend's
// src/app/module/admin/admin.service.ts (`getDashboardOverview`, mounted at
// /api/v1/admin) and the recent-* selects in its admin.utils.ts.
// Enum values mirror prisma/schema/enums.prisma.

export enum ListingStatus {
  DRAFT = "DRAFT",
  PENDING_REVIEW = "PENDING_REVIEW",
  PUBLISHED = "PUBLISHED",
  REJECTED = "REJECTED",
  PAUSED = "PAUSED",
  RENTED = "RENTED",
  ARCHIVED = "ARCHIVED",
}

export enum BookingStatus {
  PENDING = "PENDING",
  APPROVED = "APPROVED",
  REJECTED = "REJECTED",
  CANCELLED = "CANCELLED",
  EXPIRED = "EXPIRED",
  COMPLETED = "COMPLETED",
}

export enum PaymentStatus {
  PENDING = "PENDING",
  PROCESSING = "PROCESSING",
  SUCCEEDED = "SUCCEEDED",
  FAILED = "FAILED",
  CANCELLED = "CANCELLED",
  PARTIALLY_REFUNDED = "PARTIALLY_REFUNDED",
  REFUNDED = "REFUNDED",
}

export enum PaymentPurpose {
  BOOKING = "BOOKING",
  RENT = "RENT",
  SECURITY_DEPOSIT = "SECURITY_DEPOSIT",
  PLATFORM_FEE = "PLATFORM_FEE",
}

export enum RefundStatus {
  PENDING = "PENDING",
  SUCCEEDED = "SUCCEEDED",
  FAILED = "FAILED",
  CANCELLED = "CANCELLED",
}

export enum ReviewStatus {
  PENDING = "PENDING",
  PUBLISHED = "PUBLISHED",
  HIDDEN = "HIDDEN",
}

export enum ReportStatus {
  OPEN = "OPEN",
  UNDER_REVIEW = "UNDER_REVIEW",
  RESOLVED = "RESOLVED",
  DISMISSED = "DISMISSED",
}

/** Prisma Decimal fields serialize as strings in JSON. */
export type DecimalValue = string | number;

export interface AdminOverviewQuery {
  /** Trend window in days, 1–90 (backend default 30). */
  days?: number;
}

/** Mirrors `paginateUsers` sort fields in the backend's user.utils.ts. */
export type AdminUserSortBy = "createdAt" | "lastLoginAt" | "firstName";

/**
 * GET /users/admin/all query — mirrors `getAllUsers` in the backend's
 * user.service.ts (role/status filters, searchTerm over email/name/phone).
 */
export interface AdminUserListQuery {
  page?: number;
  limit?: number;
  sortBy?: AdminUserSortBy;
  sortOrder?: "asc" | "desc";
  role?: Role;
  status?: UserStatus;
  searchTerm?: string;
}

/** PATCH /users/:id/role payload (backend user.validation.ts). */
export interface ChangeUserRolePayload {
  role: Role;
}

/** PATCH /users/:id/status payload — admins can only activate or block. */
export interface ChangeUserStatusPayload {
  status: typeof UserStatus.ACTIVE | typeof UserStatus.BLOCKED;
}

export interface AdminNeedsAttention {
  pendingOwnerApplications: number;
  pendingPropertyReviews: number;
  pendingReviews: number;
  openReports: number;
  pendingBookings: number;
  pendingRefunds: number;
}

interface AdminSectionByStatus<S extends string> {
  total: number;
  byStatus: Record<S, number>;
}

export interface AdminDashboardOverview {
  generatedAt: string;
  needsAttention: AdminNeedsAttention;
  users: {
    total: number;
    byRole: Record<Role, number>;
    byStatus: Record<UserStatus, number>;
    newToday: number;
    newLast30Days: number;
  };
  ownerApplications: AdminSectionByStatus<OwnerApplicationStatus>;
  properties: AdminSectionByStatus<ListingStatus> & {
    newLast30Days: number;
  };
  bookings: AdminSectionByStatus<BookingStatus> & {
    newLast30Days: number;
  };
  payments: AdminSectionByStatus<PaymentStatus> & {
    /** Sum of SUCCEEDED payment amounts. */
    revenue: number;
    /** Sum of SUCCEEDED platform fees. */
    platformFees: number;
    refunds: AdminSectionByStatus<RefundStatus> & {
      /** Sum of SUCCEEDED refund amounts. */
      refundedAmount: number;
    };
  };
  reviews: AdminSectionByStatus<ReviewStatus>;
  reports: AdminSectionByStatus<ReportStatus>;
  messaging: {
    conversations: number;
    messages: number;
    unreadMessages: number;
  };
  favorites: { total: number };
  notifications: { total: number; unread: number };
  trends: {
    days: number;
    /** UTC day keys (YYYY-MM-DD), one per day in the window. */
    labels: string[];
    newUsers: number[];
    newBookings: number[];
    /** Daily SUCCEEDED payment revenue. */
    revenue: number[];
  };
  recent: {
    auditLogs: RecentAuditLog[];
    users: RecentUser[];
    properties: RecentProperty[];
    bookings: RecentBooking[];
    payments: RecentPayment[];
  };
}

export interface RecentPerson {
  id: string;
  firstName: string;
  lastName: string | null;
  imageUrl: string | null;
}

export interface RecentUser extends RecentPerson {
  email: string;
  role: Role;
  status: UserStatus;
  createdAt: string;
}

export interface RecentPropertyImage {
  id: string;
  propertyId: string;
  url: string;
  publicId: string | null;
  altText: string | null;
  isPrimary: boolean;
  sortOrder: number;
  createdAt: string;
}

export interface RecentProperty {
  id: string;
  title: string;
  city: string;
  status: ListingStatus;
  rentAmount: DecimalValue;
  currency: string;
  createdAt: string;
  owner: RecentPerson;
  images: RecentPropertyImage[];
}

export interface RecentBooking {
  id: string;
  status: BookingStatus;
  moveInDate: string;
  moveOutDate: string | null;
  rentAmount: DecimalValue;
  currency: string;
  createdAt: string;
  property: { id: string; title: string; city: string };
  seeker: RecentPerson;
  owner: RecentPerson;
}

export interface RecentPayment {
  id: string;
  purpose: PaymentPurpose;
  status: PaymentStatus;
  amount: DecimalValue;
  currency: string;
  createdAt: string;
  paidAt: string | null;
  payer: RecentPerson;
  owner: RecentPerson;
}

export interface RecentAuditLog {
  id: string;
  actorId: string | null;
  action: string;
  targetType: string;
  targetId: string | null;
  details: unknown;
  ipAddress: string | null;
  createdAt: string;
  actor: Omit<RecentUser, "createdAt"> | null;
}
