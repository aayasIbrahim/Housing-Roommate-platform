"use client";

import { ChevronLeft, ChevronRight, Eye, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { AuthLoading } from "@/components/auth";
import { OwnerApplicationDocuments } from "@/components/modules/owner-application/owner-application-documents";
import {
  formatDate,
  inputClassName,
  selectClassName,
  textareaClassName,
  toastError,
} from "@/components/modules/owner-application/owner-application.shared";
import { OwnerApplicationStatusBadge } from "@/components/modules/owner-application/owner-application-status-badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import {
  useDebounce,
  useOwnerApplication,
  useOwnerApplications,
  useReviewOwnerApplication,
} from "@/hooks";
import { getApiErrorMessage } from "@/lib/api-error";
import {
  OwnerApplicationStatus,
  type OwnerApplication,
  type OwnerApplicationListQuery,
} from "@/types";
import { reviewOwnerApplicationSchema } from "@/validations";

const PAGE_LIMIT = 10;

export function AdminOwnerApplications() {
  const [status, setStatus] = useState<OwnerApplicationStatus | "">("");
  const [searchInput, setSearchInput] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Debounce the search box a little instead of querying on every keystroke.
  const debouncedSearchInput = useDebounce(searchInput, 400);
  useEffect(() => {
    setSearchTerm(debouncedSearchInput.trim());
    setPage(1);
  }, [debouncedSearchInput]);

  const query: OwnerApplicationListQuery = {
    page,
    limit: PAGE_LIMIT,
    sortBy: "createdAt",
    sortOrder: "desc",
    ...(status ? { status } : {}),
    ...(searchTerm ? { searchTerm } : {}),
  };

  const { data, isPending, isError, error } = useOwnerApplications(query);
  const applications = data?.data ?? [];
  const meta = data?.meta;

  return (
    <div className="space-y-6">
      <div>
        <p className="inline-flex items-center gap-2 text-sm font-semibold text-[#176b5b]">
          <span className="size-1.5 rounded-full bg-[#3d9a77]" />
          Management
        </p>
        <h1 className="mt-2 text-[28px] font-semibold tracking-tight text-[#172a25] sm:text-[34px]">
          Owner Applications
        </h1>
        <p className="mt-1 text-[15px] leading-6 text-muted-foreground">
          Review seeker applications. Approving promotes the applicant to the
          OWNER role.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-[1fr_220px]">
        <div className="relative">
          <Search
            aria-hidden="true"
            className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[#7c8c85]"
          />
          <Input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by applicant name or email…"
            className={`${inputClassName} pl-10`}
          />
        </div>
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value as OwnerApplicationStatus | "");
            setPage(1);
          }}
          aria-label="Filter by status"
          className={selectClassName}
        >
          <option value="">All statuses</option>
          {Object.values(OwnerApplicationStatus).map((value) => (
            <option key={value} value={value}>
              {value.charAt(0) + value.slice(1).toLowerCase()}
            </option>
          ))}
        </select>
      </div>

      {isPending ? (
        <AuthLoading />
      ) : isError ? (
        <p className="text-sm text-red-600">
          {getApiErrorMessage(error, "Failed to load owner applications.")}
        </p>
      ) : applications.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-[#cfe0d6] bg-white p-8 text-center text-sm text-muted-foreground">
          No owner applications match these filters.
        </p>
      ) : (
        <>
          <div className="space-y-3">
            {applications.map((application) => (
              <article
                key={application.id}
                className="flex flex-wrap items-center gap-4 rounded-2xl border border-[#dce5df] bg-white p-5 shadow-sm shadow-[#153b2f]/5"
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#e6f2ed] text-sm font-semibold text-[#176b5b]">
                  {(application.applicant.firstName?.[0] ?? "?").toUpperCase()}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-[#172a25]">
                    {application.applicant.firstName}{" "}
                    {application.applicant.lastName ?? ""}
                    {application.businessName
                      ? ` · ${application.businessName}`
                      : ""}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {application.applicant.email} ·{" "}
                    {formatDate(application.createdAt)} ·{" "}
                    {application.documents.length} document(s)
                  </p>
                </div>
                <OwnerApplicationStatusBadge status={application.status} />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedId(application.id)}
                  className="rounded-lg px-3"
                >
                  <Eye aria-hidden="true" className="size-4" />
                  Review
                </Button>
              </article>
            ))}
          </div>

          {meta && meta.totalPages > 1 && (
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                Page {meta.page} of {meta.totalPages} ({meta.total} total)
              </p>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((prev) => prev - 1)}
                  className="rounded-lg px-3"
                >
                  <ChevronLeft aria-hidden="true" className="size-4" />
                  Prev
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={page >= meta.totalPages}
                  onClick={() => setPage((prev) => prev + 1)}
                  className="rounded-lg px-3"
                >
                  Next
                  <ChevronRight aria-hidden="true" className="size-4" />
                </Button>
              </div>
            </div>
          )}
        </>
      )}

      <Dialog
        open={Boolean(selectedId)}
        onOpenChange={(open) => {
          if (!open) setSelectedId(null);
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-2xl sm:max-w-2xl">
          {selectedId && (
            <OwnerApplicationDetail
              key={selectedId}
              id={selectedId}
              onReviewed={() => setSelectedId(null)}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function OwnerApplicationDetail({
  id,
  onReviewed,
}: {
  id: string;
  onReviewed: () => void;
}) {
  const { data, isPending, isError, error } = useOwnerApplication(id);
  const { mutate: review, isPending: isReviewing } =
    useReviewOwnerApplication();

  const [reviewStatus, setReviewStatus] = useState<OwnerApplicationStatus>(
    OwnerApplicationStatus.APPROVED,
  );
  const [rejectionReason, setRejectionReason] = useState("");
  const [reviewError, setReviewError] = useState<string | null>(null);

  if (isPending) {
    return (
      <div className="flex items-center gap-2 py-8 text-sm text-muted-foreground">
        <Spinner /> Loading application…
      </div>
    );
  }
  if (isError || !data) {
    return (
      <p className="py-8 text-sm text-red-600">
        {getApiErrorMessage(error, "Failed to load this application.")}
      </p>
    );
  }

  const application: OwnerApplication = data.data;
  const isPendingReview = application.status === OwnerApplicationStatus.PENDING;

  function handleReview() {
    const parsed = reviewOwnerApplicationSchema.safeParse({
      status: reviewStatus,
      rejectionReason,
    });
    if (!parsed.success) {
      setReviewError(
        parsed.error.issues.find((issue) => issue.path[0] === "rejectionReason")
          ?.message ?? parsed.error.issues[0]?.message,
      );
      return;
    }
    setReviewError(null);
    review(
      { id: application.id, payload: parsed.data },
      {
        onSuccess: (response) => {
          toast.add({
            title: "Review submitted",
            description: response.message,
            type: "success",
          });
          onReviewed();
        },
        onError: (err) =>
          toastError(
            err,
            "Failed to review this application.",
            "Review failed",
          ),
      },
    );
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle className="normal-case tracking-normal">
          Owner application
        </DialogTitle>
        <DialogDescription>
          {application.applicant.firstName}{" "}
          {application.applicant.lastName ?? ""} · {application.applicant.email}
          {application.applicant.phone
            ? ` · ${application.applicant.phone}`
            : ""}
        </DialogDescription>
      </DialogHeader>

      <div className="space-y-5">
        <div className="flex flex-wrap items-center gap-2">
          <OwnerApplicationStatusBadge status={application.status} />
          <span className="text-xs text-muted-foreground">
            Applied {formatDate(application.createdAt)}
            {application.businessName ? ` · ${application.businessName}` : ""}
            {application.emailVerified ? " · email verified" : ""}
          </span>
        </div>

        <DetailRow label="Applicant message">
          {application.message ?? "—"}
        </DetailRow>

        {application.status === OwnerApplicationStatus.REJECTED &&
          application.rejectionReason && (
            <DetailRow label="Rejection reason">
              {application.rejectionReason}
            </DetailRow>
          )}

        {application.reviewedBy && (
          <DetailRow label="Reviewed by">
            {application.reviewedBy.firstName}{" "}
            {application.reviewedBy.lastName ?? ""} (
            {application.reviewedBy.email}) ·{" "}
            {formatDate(application.reviewedAt)}
          </DetailRow>
        )}

        <div>
          <h3 className="mb-2 text-xs font-semibold tracking-widest text-[#7c8c85] uppercase">
            Documents
          </h3>
          <OwnerApplicationDocuments documents={application.documents} />
        </div>

        {isPendingReview && (
          <div className="space-y-4 border-t border-[#eef3f0] pt-5">
            <h3 className="text-xs font-semibold tracking-widest text-[#7c8c85] uppercase">
              Review decision
            </h3>
            <Field>
              <FieldLabel htmlFor="review-status">Decision</FieldLabel>
              <select
                id="review-status"
                value={reviewStatus}
                onChange={(e) => {
                  setReviewStatus(
                    e.target.value as
                      | OwnerApplicationStatus.APPROVED
                      | OwnerApplicationStatus.REJECTED,
                  );
                  setReviewError(null);
                }}
                className={selectClassName}
              >
                <option value={OwnerApplicationStatus.APPROVED}>Approve</option>
                <option value={OwnerApplicationStatus.REJECTED}>Reject</option>
              </select>
            </Field>

            {reviewStatus === OwnerApplicationStatus.REJECTED && (
              <Field>
                <FieldLabel htmlFor="rejection-reason">
                  Rejection reason (required)
                </FieldLabel>
                <Textarea
                  id="rejection-reason"
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  maxLength={2000}
                  rows={3}
                  placeholder="Explain why this application is being rejected…"
                  className={textareaClassName}
                />
              </Field>
            )}

            {reviewError && (
              <p className="text-sm text-red-600">{reviewError}</p>
            )}

            <Button
              type="button"
              disabled={isReviewing}
              onClick={handleReview}
              className="h-12 w-full rounded-xl bg-[#176b5b] px-5 text-sm font-semibold text-white hover:bg-[#12594c]"
            >
              {isReviewing ? <Spinner /> : null}
              {reviewStatus === OwnerApplicationStatus.APPROVED
                ? "Approve application"
                : "Reject application"}
            </Button>
          </div>
        )}
      </div>
    </>
  );
}

function DetailRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <h3 className="mb-1 text-xs font-semibold tracking-widest text-[#7c8c85] uppercase">
        {label}
      </h3>
      <p className="text-sm leading-6 text-[#263b35]">{children}</p>
    </div>
  );
}
