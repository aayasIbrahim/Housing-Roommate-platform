import {
  useMutation,
  useQuery,
  useQueryClient,
  useSuspenseQuery,
  type QueryClient,
} from "@tanstack/react-query";

import {
  addPropertyImages,
  archiveProperty,
  createProperty,
  deleteProperty,
  getAdminProperties,
  getMyProperties,
  getPublicProperties,
  getPropertyById,
  pauseProperty,
  removePropertyImage,
  resumeProperty,
  reviewProperty,
  submitPropertyForReview,
  updateProperty,
  updatePropertyImage,
} from "@/api";
import type {
  CreatePropertyPayload,
  PropertyListQuery,
  ReviewPropertyPayload,
  UpdatePropertyImagePayload,
  UpdatePropertyPayload,
} from "@/types";

export const publicPropertiesQueryKey = (query?: PropertyListQuery) =>
  ["properties", "public", query ?? {}] as const;

export const myPropertiesQueryKey = (query?: PropertyListQuery) =>
  ["properties", "my", query ?? {}] as const;

export const adminPropertiesQueryKey = (query?: PropertyListQuery) =>
  ["properties", "admin-all", query ?? {}] as const;

export const propertyQueryKey = (id: string) =>
  ["properties", "detail", id] as const;

function invalidateProperties(queryClient: QueryClient, id?: string) {
  // One prefix covers the public/my/admin lists and every detail.
  void queryClient.invalidateQueries({ queryKey: ["properties"] });
  if (id) {
    void queryClient.invalidateQueries({ queryKey: propertyQueryKey(id) });
  }
}

/** GET /properties — public PUBLISHED listings (seeker browse). */
export function usePublicProperties(query?: PropertyListQuery) {
  return useQuery({
    queryKey: publicPropertiesQueryKey(query),
    queryFn: () => getPublicProperties(query),
    placeholderData: (previous) => previous,
  });
}

/** GET /properties/my — the signed-in OWNER's listings. */
export function useMyProperties(query?: PropertyListQuery) {
  return useQuery({
    queryKey: myPropertiesQueryKey(query),
    queryFn: () => getMyProperties(query),
    placeholderData: (previous) => previous,
  });
}

/** GET /properties/admin/all — ADMIN only (review queue + every listing). */
export function useAdminProperties(query?: PropertyListQuery) {
  return useQuery({
    queryKey: adminPropertiesQueryKey(query),
    queryFn: () => getAdminProperties(query),
    placeholderData: (previous) => previous,
  });
}

/**
 * Suspense variant of the admin list (same pattern as useAdminUsers): the
 * table throws to the nearest <Suspense>/<QueryErrorBoundary> while
 * loading/erroring, so only the list area suspends. Keeps the previous
 * page on screen while filters change.
 */
export function useSuspenseAdminProperties(query?: PropertyListQuery) {
  return useSuspenseQuery({
    queryKey: adminPropertiesQueryKey(query),
    queryFn: () => getAdminProperties(query),
  });
}

/** GET /properties/:id — public for PUBLISHED listings; disabled without an id. */
export function useProperty(id?: string) {
  return useQuery({
    queryKey: propertyQueryKey(id ?? ""),
    queryFn: () => getPropertyById(id as string),
    enabled: Boolean(id),
  });
}

/** POST /properties — OWNER creates a DRAFT listing (multipart data + images). */
export function useCreateProperty() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      payload,
      images,
    }: {
      payload: CreatePropertyPayload;
      images?: File[];
    }) => createProperty(payload, images),
    onSuccess: () => invalidateProperties(queryClient),
  });
}

/** PATCH /properties/:id — OWNER edits a DRAFT/REJECTED/PAUSED listing. */
export function useUpdateProperty() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdatePropertyPayload;
    }) => updateProperty(id, payload),
    onSuccess: (_data, { id }) => invalidateProperties(queryClient, id),
  });
}

/** DELETE /properties/:id — OWNER hard-deletes a DRAFT listing. */
export function useDeleteProperty() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteProperty(id),
    onSuccess: (_data, id) => invalidateProperties(queryClient, id),
  });
}

/** POST /properties/:id/submit-for-review — OWNER sends a DRAFT/REJECTED listing to admin review. */
export function useSubmitPropertyForReview() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => submitPropertyForReview(id),
    onSuccess: (_data, id) => invalidateProperties(queryClient, id),
  });
}

/** POST /properties/:id/pause — OWNER hides a PUBLISHED listing. */
export function usePauseProperty() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => pauseProperty(id),
    onSuccess: (_data, id) => invalidateProperties(queryClient, id),
  });
}

/** POST /properties/:id/resume — OWNER makes a PAUSED listing live again. */
export function useResumeProperty() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => resumeProperty(id),
    onSuccess: (_data, id) => invalidateProperties(queryClient, id),
  });
}

/** POST /properties/:id/archive — OWNER permanently archives a listing. */
export function useArchiveProperty() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => archiveProperty(id),
    onSuccess: (_data, id) => invalidateProperties(queryClient, id),
  });
}

/** PATCH /properties/:id/review — ADMIN publishes or rejects a pending listing. */
export function useReviewProperty() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: ReviewPropertyPayload;
    }) => reviewProperty(id, payload),
    onSuccess: (_data, { id }) => invalidateProperties(queryClient, id),
  });
}

/** POST /properties/:id/images — OWNER adds photos to an editable listing. */
export function useAddPropertyImages() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      files,
      altText,
    }: {
      id: string;
      files: File[];
      altText?: string;
    }) => addPropertyImages(id, files, altText),
    onSuccess: (_data, { id }) => invalidateProperties(queryClient, id),
  });
}

/** PATCH /properties/:id/images/:imageId — OWNER updates alt text / cover photo / order. */
export function useUpdatePropertyImage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      propertyId,
      imageId,
      payload,
    }: {
      propertyId: string;
      imageId: string;
      payload: UpdatePropertyImagePayload;
    }) => updatePropertyImage(propertyId, imageId, payload),
    onSuccess: (_data, { propertyId }) =>
      invalidateProperties(queryClient, propertyId),
  });
}

/** DELETE /properties/:id/images/:imageId — OWNER removes a photo. */
export function useRemovePropertyImage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      propertyId,
      imageId,
    }: {
      propertyId: string;
      imageId: string;
    }) => removePropertyImage(propertyId, imageId),
    onSuccess: (_data, { propertyId }) =>
      invalidateProperties(queryClient, propertyId),
  });
}
