"use client";

import { FileUp } from "lucide-react";
import { useState, type ChangeEvent } from "react";

import { AuthLoading } from "@/components/auth";
import { ApplyOwnerApplicationForm } from "@/components/form/ownerApplication/ApplyOwnerApplicationForm";
import { OwnerApplicationDocuments } from "@/components/modules/owner-application/owner-application-documents";
import {
  fileInputClassName,
  formatDate,
  selectClassName,
  toastError,
  toastInvalidDocument,
} from "@/components/modules/owner-application/owner-application.shared";
import { OwnerApplicationStatusBadge } from "@/components/modules/owner-application/owner-application-status-badge";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import {
  useAddOwnerApplicationDocuments,
  useMyOwnerApplications,
  useRemoveOwnerApplicationDocument,
  useWithdrawOwnerApplication,
} from "@/hooks";
import { getApiErrorMessage } from "@/lib/api-error";
import {
  OWNER_DOCUMENT_TYPES,
  OwnerApplicationStatus,
  OwnerDocumentType,
  type OwnerApplication,
} from "@/types";
import {
  OWNER_DOCUMENT_ACCEPT,
  OWNER_DOCUMENT_TYPE_LABELS,
  validateDocumentFiles,
} from "@/utils";

/** How many documents of `type` the application already has. */
function countDocuments(
  application: OwnerApplication,
  type: OwnerDocumentType,
) {
  return application.documents.filter((document) => document.type === type)
    .length;
}

export function SeekerOwnerApplication() {
  const { data, isPending, isError, error } = useMyOwnerApplications({
    page: 1,
    limit: 10,
    sortBy: "createdAt",
    sortOrder: "desc",
  });
  const applications = data?.data ?? [];
  const pending = applications.find(
    (application) => application.status === OwnerApplicationStatus.PENDING,
  );
  const approved = applications.find(
    (application) => application.status === OwnerApplicationStatus.APPROVED,
  );

  if (isPending) return <AuthLoading />;
  if (isError) {
    return (
      <p className="text-sm text-red-600">
        {getApiErrorMessage(error, "Failed to load your owner applications.")}
      </p>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="inline-flex items-center gap-2 text-sm font-semibold text-[#176b5b]">
          <span className="size-1.5 rounded-full bg-[#3d9a77]" />
          Account
        </p>
        <h1 className="mt-2 text-[28px] font-semibold tracking-tight text-[#172a25] sm:text-[34px]">
          Become an owner
        </h1>
        <p className="mt-1 max-w-2xl text-[15px] leading-6 text-muted-foreground">
          Apply to list your own properties on NestMate. An admin reviews every
          application — you&apos;ll be notified once there&apos;s a decision.
        </p>
      </div>

      {pending ? (
        <PendingApplicationCard application={pending} />
      ) : approved ? (
        <section className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
          <h2 className="text-base font-semibold text-emerald-900">
            You&apos;re an owner
          </h2>
          <p className="mt-1 text-sm text-emerald-800">
            Your owner application was approved. You can start listing
            properties from your owner dashboard.
          </p>
        </section>
      ) : (
        <ApplyOwnerApplicationForm />
      )}

      {applications.length > 0 && (
        <section>
          <h2 className="mb-3 text-xs font-semibold tracking-widest text-[#7c8c85] uppercase">
            Application history
          </h2>
          <div className="space-y-3">
            {applications.map((application) => (
              <ApplicationHistoryCard
                key={application.id}
                application={application}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function PendingApplicationCard({
  application,
}: {
  application: OwnerApplication;
}) {
  const { mutate: withdraw, isPending: isWithdrawing } =
    useWithdrawOwnerApplication();
  const { mutate: addDocuments, isPending: isUploading } =
    useAddOwnerApplicationDocuments();
  const { mutate: removeDocument } = useRemoveOwnerApplicationDocument();

  const [confirmingWithdraw, setConfirmingWithdraw] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [documentType, setDocumentType] = useState<OwnerDocumentType>(
    OwnerDocumentType.OTHER,
  );
  const [newFiles, setNewFiles] = useState<File[]>([]);

  function handleRemove(documentId: string) {
    if (isWithdrawing) return;
    setRemovingId(documentId);
    removeDocument(
      { applicationId: application.id, documentId },
      {
        onSuccess: () =>
          toast.add({ title: "Document deleted", type: "success" }),
        onError: (err) => toastError(err, "Failed to delete the document."),
        onSettled: () => setRemovingId(null),
      },
    );
  }

  function handleNewFiles(event: ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(event.target.files ?? []);
    const message = validateDocumentFiles(
      selected,
      countDocuments(application, documentType),
    );
    if (message) {
      toastInvalidDocument(message);
      event.target.value = "";
      return;
    }
    setNewFiles(selected);
  }

  function handleUpload() {
    if (isWithdrawing) return;
    addDocuments(
      { id: application.id, files: newFiles, payload: { type: documentType } },
      {
        onSuccess: () => {
          toast.add({ title: "Documents uploaded", type: "success" });
          setNewFiles([]);
        },
        onError: (err) => toastError(err, "Failed to upload documents."),
      },
    );
  }

  function handleWithdraw() {
    if (isWithdrawing) return;
    withdraw(application.id, {
      onSuccess: () => {
        toast.add({ title: "Application withdrawn", type: "success" });
        setConfirmingWithdraw(false);
      },
      onError: (err) => toastError(err, "Failed to withdraw the application."),
    });
  }

  return (
    <section className="rounded-2xl border border-[#dce5df] bg-white p-6 shadow-sm shadow-[#153b2f]/5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-[#172a25]">
          {application.businessName ?? "Your owner application"}
        </h2>
        <OwnerApplicationStatusBadge status={application.status} />
      </div>
      <p className="mt-1 text-sm text-muted-foreground">
        Submitted {formatDate(application.createdAt)}. An admin is reviewing it
        — you can still add or remove documents, or withdraw the application.
      </p>
      {application.message && (
        <p className="mt-3 rounded-xl bg-[#f4f8f5] px-4 py-3 text-sm text-[#263b35]">
          {application.message}
        </p>
      )}

      <h3 className="mt-6 mb-2 text-xs font-semibold tracking-widest text-[#7c8c85] uppercase">
        Documents
      </h3>
      <OwnerApplicationDocuments
        documents={application.documents}
        onRemove={(document) => handleRemove(document.id)}
        removingId={removingId}
        removeDisabled={isWithdrawing}
      />

      <div className="mt-5 grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <Field>
          <FieldLabel htmlFor="document-type">Document type</FieldLabel>
          <select
            id="document-type"
            disabled={isWithdrawing || isUploading}
            value={documentType}
            onChange={(e) =>
              setDocumentType(e.target.value as OwnerDocumentType)
            }
            className={selectClassName}
          >
            {OWNER_DOCUMENT_TYPES.map((type) => (
              <option key={type} value={type}>
                {OWNER_DOCUMENT_TYPE_LABELS[type]}
              </option>
            ))}
          </select>
        </Field>
        <Field>
          <FieldLabel htmlFor="document-files">Files (PDF/DOC/DOCX)</FieldLabel>
          <Input
            id="document-files"
            disabled={isWithdrawing || isUploading}
            type="file"
            multiple
            accept={OWNER_DOCUMENT_ACCEPT}
            onChange={handleNewFiles}
            className={fileInputClassName}
          />
        </Field>
        <Button
          type="button"
          disabled={isUploading || isWithdrawing || newFiles.length === 0}
          onClick={handleUpload}
          className="h-12 rounded-xl bg-[#176b5b] px-5 text-sm font-semibold text-white hover:bg-[#12594c]"
        >
          {isUploading ? (
            <Spinner />
          ) : (
            <FileUp aria-hidden="true" className="size-4" />
          )}
          Upload
        </Button>
      </div>

      <div className="mt-6 border-t border-[#eef3f0] pt-4">
        {confirmingWithdraw ? (
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-sm text-[#263b35]">
              Withdraw this application? You can apply again afterwards.
            </p>
            <Button
              type="button"
              variant="destructive"
              disabled={isWithdrawing}
              onClick={handleWithdraw}
              className="rounded-xl px-4"
            >
              {isWithdrawing ? <Spinner /> : null}
              Yes, withdraw
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={isWithdrawing}
              onClick={() => setConfirmingWithdraw(false)}
              className="rounded-xl px-4"
            >
              Keep application
            </Button>
          </div>
        ) : (
          <Button
            type="button"
            variant="outline"
            disabled={isUploading || removingId !== null}
            onClick={() => setConfirmingWithdraw(true)}
            className="rounded-xl px-4"
          >
            Withdraw application
          </Button>
        )}
      </div>
    </section>
  );
}

function ApplicationHistoryCard({
  application,
}: {
  application: OwnerApplication;
}) {
  return (
    <article className="rounded-2xl border border-[#dce5df] bg-white p-5 shadow-sm shadow-[#153b2f]/5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-[#172a25]">
          {application.businessName ?? "Owner application"}
        </h3>
        <OwnerApplicationStatusBadge status={application.status} />
      </div>
      <p className="mt-1 text-xs text-muted-foreground">
        {formatDate(application.createdAt)}
      </p>
      {application.status === OwnerApplicationStatus.REJECTED &&
        application.rejectionReason && (
          <p className="mt-2 text-sm text-red-700">
            Rejected: {application.rejectionReason}
          </p>
        )}
      {application.documents.length > 0 && (
        <div className="mt-3">
          <OwnerApplicationDocuments documents={application.documents} />
        </div>
      )}
    </article>
  );
}
