// Mirrors the backend's property image rules (property.service
// assertImageFile + its multer limits): real JPEG/PNG/WEBP only, max 10
// files per upload, 5 MB per file by default (UPLOAD_MAX_FILE_SIZE_MB on
// the backend can override the size).

export const PROPERTY_IMAGE_ACCEPT =
  "image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp";

export const MAX_PROPERTY_IMAGES_PER_UPLOAD = 10;
export const MAX_PROPERTY_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;

const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

/** Returns an error message, or null when the files are acceptable. */
export function validatePropertyImages(
  files: File[],
  existingCount = 0,
): string | null {
  if (files.length > MAX_PROPERTY_IMAGES_PER_UPLOAD) {
    return `You can upload at most ${MAX_PROPERTY_IMAGES_PER_UPLOAD} photos at once.`;
  }
  if (existingCount > 0 && existingCount + files.length > 20) {
    return "This listing already has a lot of photos. Remove some before adding more.";
  }
  for (const file of files) {
    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      return `"${file.name}" is not supported. Please upload a JPEG, PNG, or WEBP photo.`;
    }
    if (file.size > MAX_PROPERTY_IMAGE_SIZE_BYTES) {
      return `"${file.name}" is larger than 5 MB.`;
    }
  }
  return null;
}
