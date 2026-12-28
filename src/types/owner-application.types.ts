// Owner-application shapes returned by the backend's
// src/app/module/ownerApplication/* module (mounted at /api/v1/owner-applications).
// Field names mirror its Prisma models (prisma/schema/ownerApplication.prisma
// + enums.prisma) and the `applicationInclude` select in its utils.

export enum OwnerApplicationStatus {
  PENDING = "PENDING",
  APPROVED = "APPROVED",
  REJECTED = "REJECTED",
  WITHDRAWN = "WITHDRAWN",
}

export enum OwnerDocumentType {
  GOVERNMENT_ID = "GOVERNMENT_ID",
  PROOF_OF_OWNERSHIP = "PROOF_OF_OWNERSHIP",
  AUTHORIZATION_LETTER = "AUTHORIZATION_LETTER",
  OTHER = "OTHER",
}

/** The multipart field names the backend accepts on POST /apply (max 5 files each). */
export const OWNER_DOCUMENT_TYPES: readonly OwnerDocumentType[] = [
  OwnerDocumentType.GOVERNMENT_ID,
  OwnerDocumentType.PROOF_OF_OWNERSHIP,
  OwnerDocumentType.AUTHORIZATION_LETTER,
  OwnerDocumentType.OTHER,
] as const;

/** Applicant summary included by the backend (applicationInclude.applicant). */
export interface OwnerApplicationApplicant {
  id: string;
  email: string;
  firstName: string;
  lastName: string | null;
  phone: string | null;
  imageUrl: string | null;
  role: string;
  emailVerified: boolean;
}

/** Reviewer summary included by the backend (applicationInclude.reviewedBy). */
export interface OwnerApplicationReviewer {
  id: string;
  email: string;
  firstName: string;
  lastName: string | null;
}

export interface OwnerApplicationDocument {
  id: string;
  applicationId: string;
  uploadedById: string;
  type: OwnerDocumentType;
  fileUrl: string;
  filePublicId: string | null;
  createdAt: string;
}

export interface OwnerApplication {
  id: string;
  applicantId: string;
  status: OwnerApplicationStatus;
  businessName: string | null;
  message: string | null;
  emailVerified: boolean;
  verifiedAt: string | null;
  rejectionReason: string | null;
  reviewedById: string | null;
  reviewedAt: string | null;
  createdAt: string;
  updatedAt: string;
  applicant: OwnerApplicationApplicant;
  reviewedBy: OwnerApplicationReviewer | null;
  documents: OwnerApplicationDocument[];
}

/** Query params shared by GET /owner-applications/my and GET /owner-applications. */
export interface OwnerApplicationListQuery {
  page?: number;
  limit?: number;
  sortBy?: "createdAt" | "updatedAt";
  sortOrder?: "asc" | "desc";
  /** Admin list only. */
  status?: OwnerApplicationStatus;
  /** Admin list only: matches applicant email / first name. */
  searchTerm?: string;
}

// Payload types inferred from the Zod schemas in
// "@/validations/owner-application.validation" (which mirror the backend's
// ownerApplication.validation.ts), re-exported the same way auth payloads are.
export type {
  AddOwnerApplicationDocumentsPayload,
  ApplyOwnerApplicationPayload,
  ReviewOwnerApplicationPayload,
} from "@/validations/owner-application.validation";
