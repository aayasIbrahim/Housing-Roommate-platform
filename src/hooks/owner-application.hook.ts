import {
  addOwnerApplicationDocuments,
  applyOwnerApplication,
  getMyOwnerApplications,
  getOwnerApplicationById,
  getOwnerApplications,
  removeOwnerApplicationDocument,
  reviewOwnerApplication,
  withdrawOwnerApplication,
} from "@/api";
import type {
  AddOwnerApplicationDocumentsPayload,
  ApplyOwnerApplicationPayload,
  OwnerApplicationListQuery,
  OwnerDocumentType,
  ReviewOwnerApplicationPayload,
} from "@/types";
import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";

import { meQueryKey } from "./auth.hook";

export const myOwnerApplicationsQueryKey = (
  query?: OwnerApplicationListQuery,
) => ["owner-applications", "my", query ?? {}] as const;

export const ownerApplicationsQueryKey = (query?: OwnerApplicationListQuery) =>
  ["owner-applications", "all", query ?? {}] as const;

export const ownerApplicationQueryKey = (id: string) =>
  ["owner-applications", "detail", id] as const;

function invalidateOwnerApplications(queryClient: QueryClient, id?: string) {
  void queryClient.invalidateQueries({ queryKey: ["owner-applications"] });
  if (id) {
    void queryClient.invalidateQueries({
      queryKey: ownerApplicationQueryKey(id),
    });
  }
}

/** GET /owner-applications/my — the signed-in user's applications. */
export function useMyOwnerApplications(query?: OwnerApplicationListQuery) {
  return useQuery({
    queryKey: myOwnerApplicationsQueryKey(query),
    queryFn: () => getMyOwnerApplications(query),
  });
}

/** GET /owner-applications — ADMIN list, supports status/searchTerm filters. */
export function useOwnerApplications(query?: OwnerApplicationListQuery) {
  return useQuery({
    queryKey: ownerApplicationsQueryKey(query),
    queryFn: () => getOwnerApplications(query),
  });
}

/** GET /owner-applications/:id — ADMIN or the applicant; disabled without an id. */
export function useOwnerApplication(id?: string) {
  return useQuery({
    queryKey: ownerApplicationQueryKey(id ?? ""),
    queryFn: () => getOwnerApplicationById(id as string),
    enabled: Boolean(id),
  });
}

/** POST /owner-applications/apply — files are keyed by document type. */
export function useApplyOwnerApplication() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      payload,
      filesByType,
    }: {
      payload: ApplyOwnerApplicationPayload;
      filesByType?: Partial<Record<OwnerDocumentType, File[]>>;
    }) => applyOwnerApplication(payload, filesByType),
    onSuccess: () => invalidateOwnerApplications(queryClient),
  });
}

/** PATCH /owner-applications/:id/review — approval also changes the applicant's role, so refresh `me` too. */
export function useReviewOwnerApplication() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: ReviewOwnerApplicationPayload;
    }) => reviewOwnerApplication(id, payload),
    onSuccess: (_data, { id }) => {
      invalidateOwnerApplications(queryClient, id);
      void queryClient.invalidateQueries({ queryKey: meQueryKey });
    },
  });
}

/** DELETE /owner-applications/:id — withdraw a PENDING application. */
export function useWithdrawOwnerApplication() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => withdrawOwnerApplication(id),
    onSuccess: (_data, id) => invalidateOwnerApplications(queryClient, id),
  });
}

/** POST /owner-applications/:id/documents — upload more documents to a PENDING application. */
export function useAddOwnerApplicationDocuments() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      files,
      payload,
    }: {
      id: string;
      files: File[];
      payload?: AddOwnerApplicationDocumentsPayload;
    }) => addOwnerApplicationDocuments(id, files, payload),
    onSuccess: (_data, { id }) => invalidateOwnerApplications(queryClient, id),
  });
}

/** DELETE /owner-applications/:id/documents/:documentId */
export function useRemoveOwnerApplicationDocument() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      applicationId,
      documentId,
    }: {
      applicationId: string;
      documentId: string;
    }) => removeOwnerApplicationDocument(applicationId, documentId),
    onSuccess: (_data, { applicationId }) =>
      invalidateOwnerApplications(queryClient, applicationId),
  });
}
