import apiClient from "@/lib/apiClient";
import {
  OWNER_DOCUMENT_TYPES,
  type AddOwnerApplicationDocumentsPayload,
  type ApplyOwnerApplicationPayload,
  type ApiResponse,
  type OwnerApplication,
  type OwnerApplicationDocument,
  type OwnerApplicationListQuery,
  type OwnerDocumentType,
  type ReviewOwnerApplicationPayload,
} from "@/types";

// Every function mirrors a route in the backend's
// src/app/module/ownerApplication/ownerApplication.route.ts
// (mounted at /api/v1/owner-applications).

function toQuery(query?: OwnerApplicationListQuery) {
  if (!query) return undefined;
  return Object.fromEntries(
    Object.entries(query).filter(
      ([, value]) => value !== undefined && value !== "",
    ),
  );
}

/**
 * POST /owner-applications/apply — SEEKER only, verified email required.
 * Multipart: the backend's parseMultipartPayload reads the payload from a
 * JSON string in the `data` field, and each document goes under a field
 * named by its type (GOVERNMENT_ID, PROOF_OF_OWNERSHIP, ...; max 5 each).
 */
export function applyOwnerApplication(
  payload: ApplyOwnerApplicationPayload,
  filesByType?: Partial<Record<OwnerDocumentType, File[]>>,
) {
  const formData = new FormData();
  formData.append("data", JSON.stringify(payload));
  for (const type of OWNER_DOCUMENT_TYPES) {
    for (const file of filesByType?.[type] ?? []) {
      formData.append(type, file);
    }
  }
  return apiClient<ApiResponse<OwnerApplication>>("/owner-applications/apply", {
    method: "POST",
    body: formData,
  });
}

/** GET /owner-applications/my — the signed-in applicant's own applications. */
export function getMyOwnerApplications(query?: OwnerApplicationListQuery) {
  return apiClient<ApiResponse<OwnerApplication[]>>("/owner-applications/my", {
    query: toQuery(query),
  });
}

/** GET /owner-applications — ADMIN only; supports ?status=&searchTerm=&page=. */
export function getOwnerApplications(query?: OwnerApplicationListQuery) {
  return apiClient<ApiResponse<OwnerApplication[]>>("/owner-applications", {
    query: toQuery(query),
  });
}

/** GET /owner-applications/:id — ADMIN or the applicant. */
export function getOwnerApplicationById(id: string) {
  return apiClient<ApiResponse<OwnerApplication>>(`/owner-applications/${id}`);
}

/** PATCH /owner-applications/:id/review — ADMIN approves/rejects; approval makes the applicant an OWNER. */
export function reviewOwnerApplication(
  id: string,
  payload: ReviewOwnerApplicationPayload,
) {
  return apiClient<ApiResponse<OwnerApplication>>(
    `/owner-applications/${id}/review`,
    { method: "PATCH", body: payload },
  );
}

/** DELETE /owner-applications/:id — the applicant withdraws a PENDING application. */
export function withdrawOwnerApplication(id: string) {
  return apiClient<ApiResponse<OwnerApplication>>(`/owner-applications/${id}`, {
    method: "DELETE",
  });
}

/**
 * POST /owner-applications/:id/documents — multipart `files` (max 5) plus an
 * optional `type` field. Only on the applicant's own PENDING application.
 */
export function addOwnerApplicationDocuments(
  id: string,
  files: File[],
  payload?: AddOwnerApplicationDocumentsPayload,
) {
  const formData = new FormData();
  if (payload?.type) formData.append("type", payload.type);
  for (const file of files) formData.append("files", file);
  return apiClient<ApiResponse<OwnerApplicationDocument[]>>(
    `/owner-applications/${id}/documents`,
    { method: "POST", body: formData },
  );
}

/**
 * Path (relative to the API base) of the authenticated document stream:
 * GET /owner-applications/:id/documents/:documentId/file — inline for
 * preview, ?download=1 to force a download. Used directly as an
 * href/iframe src; cookies go along because it is same-origin.
 */
export function ownerApplicationDocumentFileUrl(
  applicationId: string,
  documentId: string,
  download = false,
) {
  const path = `/owner-applications/${applicationId}/documents/${documentId}/file`;
  return download ? `${path}?download=1` : path;
}

/** Fetches the document stream as a Blob so its real type (pdf/doc/docx) is known before previewing. */
export function fetchOwnerApplicationDocumentBlob(
  applicationId: string,
  documentId: string,
) {
  return apiClient<Blob, "blob">(
    ownerApplicationDocumentFileUrl(applicationId, documentId),
    {
      responseType: "blob",
    },
  );
}

/** DELETE /owner-applications/:id/documents/:documentId — applicant only, PENDING only. */
export function removeOwnerApplicationDocument(
  applicationId: string,
  documentId: string,
) {
  return apiClient<ApiResponse<null>>(
    `/owner-applications/${applicationId}/documents/${documentId}`,
    { method: "DELETE" },
  );
}
