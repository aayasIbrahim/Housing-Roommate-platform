import type { BookingStatus, ReportStatus } from "@/types/admin.types";
import type { ListingStatus } from "@/types/admin.types";
import type { PropertyImage } from "@/types/property.types";
import type { Role, UserStatus } from "@/types/user.types";

// Report shapes mirror the backend's
// src/app/module/report/* module (mounted at /api/v1/reports)
// and prisma/schema/marketplace.prisma (`Report` model) + enums.prisma
// (`ReportStatus`, re-exported from admin.types.ts). The include
// (`reportInclude` in report.utils.ts) keeps the reporter's identity
// minimal on purpose: no email/phone for the reporter, while the reported
// user / assignee carry contact details for the moderation queue.

/** Reporter summary included by the backend (`reporterSelect`). */
export interface ReportReporter {
  id: string;
  firstName: string;
  lastName: string | null;
  imageUrl: string | null;
  role: Role;
}

/** Reported-user / assignee summary (`partyUserSelect` — includes contact info). */
export interface ReportPartyUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string | null;
  phone: string | null;
  imageUrl: string | null;
  role: Role;
  status: UserStatus;
}

/** Property summary on a report (`null` when the report is not about a listing). */
export interface ReportProperty {
  id: string;
  title: string;
  city: string;
  status: ListingStatus;
  ownerId: string;
  /** At most one image (the primary one first). */
  images: PropertyImage[];
}

/** Booking summary on a report (`null` when not about a booking). */
export interface ReportBooking {
  id: string;
  status: BookingStatus;
  moveInDate: string;
  moveOutDate: string | null;
  seekerId: string;
  ownerId: string;
  property: {
    id: string;
    title: string;
  };
}

export interface Report {
  id: string;
  reporterId: string;
  reportedUserId: string | null;
  propertyId: string | null;
  bookingId: string | null;
  assigneeId: string | null;
  reason: string;
  details: string | null;
  status: ReportStatus;
  resolution: string | null;
  resolvedAt: string | null;
  createdAt: string;
  updatedAt: string;
  reporter: ReportReporter;
  reportedUser: ReportPartyUser | null;
  assignee: ReportPartyUser | null;
  property: ReportProperty | null;
  booking: ReportBooking | null;
}

/** Mirrors `paginateReports` sort fields in the backend's report.utils.ts. */
export type ReportSortBy = "createdAt" | "updatedAt" | "resolvedAt";

/**
 * Query params shared by GET /reports/my and GET /reports/admin/all
 * (backend `buildReportWhere`). `reporterId`/`reportedUserId`/`assigneeId`
 * are admin-list only (on /my they just narrow your own reports further).
 */
export interface ReportListQuery {
  page?: number;
  limit?: number;
  sortBy?: ReportSortBy;
  sortOrder?: "asc" | "desc";
  status?: ReportStatus;
  /** Matches reason, details, resolution or the property title. */
  searchTerm?: string;
  propertyId?: string;
  bookingId?: string;
  /** Admin list only. */
  reporterId?: string;
  /** Admin list only. */
  reportedUserId?: string;
  /** Admin list only. */
  assigneeId?: string;
}

// Payload types inferred from the Zod schemas in
// "@/validations/report.validation" (which mirror the backend's
// report.validation.ts), re-exported the same way booking payloads are.
export type {
  AssignReportPayload,
  CreateReportPayload,
  ReportFormValues,
  UpdateReportStatusPayload,
  UpdateReportStatusFormValues,
} from "@/validations/report.validation";
