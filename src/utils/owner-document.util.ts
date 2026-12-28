import { OwnerDocumentType } from "@/types";

// Mirrors the backend's owner-application document rules
// (ownerApplication.service.assertDocumentFile + its multer limits):
// real PDF/DOC/DOCX only, max 5 files per upload, 5 MB per file by default
// (UPLOAD_MAX_FILE_SIZE_MB on the backend can override the size).

export const OWNER_DOCUMENT_ACCEPT =
  ".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document";

export const MAX_DOCUMENTS_PER_TYPE = 5;
export const MAX_DOCUMENT_SIZE_BYTES = 5 * 1024 * 1024;

const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

/** Returns an error message, or null when the files are acceptable. */
export function validateDocumentFiles(
  files: File[],
  existingCount = 0,
): string | null {
  if (existingCount + files.length > MAX_DOCUMENTS_PER_TYPE) {
    return `You can upload at most ${MAX_DOCUMENTS_PER_TYPE} files per document type.`;
  }
  for (const file of files) {
    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      return `"${file.name}" is not supported. Please upload a PDF, DOC, or DOCX file.`;
    }
    if (file.size > MAX_DOCUMENT_SIZE_BYTES) {
      return `"${file.name}" is larger than 5 MB.`;
    }
  }
  return null;
}

export const OWNER_DOCUMENT_TYPE_LABELS: Record<OwnerDocumentType, string> = {
  [OwnerDocumentType.GOVERNMENT_ID]: "Government ID",
  [OwnerDocumentType.PROOF_OF_OWNERSHIP]: "Proof of ownership",
  [OwnerDocumentType.AUTHORIZATION_LETTER]: "Authorization letter",
  [OwnerDocumentType.OTHER]: "Other",
};
