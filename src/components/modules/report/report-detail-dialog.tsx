"use client";

import { useForm } from "@tanstack/react-form";
import { useQuery } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { AdminStatusBadge } from "@/components/admin/admin-status-badge";
import {
  formatReportDateTime,
  getPartyName,
  getReportTargetLabel,
  isReportClosed,
} from "@/components/modules/report/report.shared";
import {
  selectClassName,
  toastError,
} from "@/components/modules/owner-application/owner-application.shared";
import { InlineConfirm } from "@/components/shared";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { getAdminUsers } from "@/api";
import {
  useAssignReport,
  useDeleteReport,
  useGetMe,
  useReport,
  useUpdateReportStatus,
} from "@/hooks";
import { getApiErrorMessage } from "@/lib/api-error";
import { dashboardPathByRole } from "@/routes";
import { ReportStatus, Role, type Report } from "@/types";
import {
  assignReportFormSchema,
  updateReportStatusFormSchema,
  type UpdateReportStatusFormValues,
} from "@/validations/report.validation";

const textareaClassName =
  "rounded-xl border-[#dce5df] bg-white px-3.5 shadow-sm shadow-[#153b2f]/[0.03] focus-visible:border-[#38836d] focus-visible:ring-[#38836d]/15";

function Fact({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
        {label}
      </p>
      <div className="mt-0.5 text-sm text-[#263b35]">{children}</div>
    </div>
  );
}

/**
 * Report detail (GET /reports/:id) with its role-specific actions:
 * - reporter (my mode): withdraw a still-open report;
 * - ADMIN: assign to another admin, move status (resolution required to
 *   resolve), or delete any report. Closed reports accept no changes on
 *   the backend, so those controls disappear once terminal.
 */
export function ReportDetailDialog({
  reportId,
  mode,
  onClose,
}: {
  reportId: string | null;
  mode: "my" | "admin";
  onClose: () => void;
}) {
  const { data, isPending, isError, error } = useReport(reportId ?? undefined);
  const report = data?.data;
  const { data: meData } = useGetMe();
  const user = meData?.data;
  const isAdmin = mode === "admin";
  const closed = report ? isReportClosed(report.status) : false;

  const { mutate: deleteReport, isPending: isDeleting } = useDeleteReport();
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  function handleDelete() {
    if (!report || isDeleting) return;
    deleteReport(report.id, {
      onSuccess: () => {
        toast.add({ title: "Report deleted", type: "success" });
        setConfirmingDelete(false);
        onClose();
      },
      onError: (err) => toastError(err, "Failed to delete the report."),
    });
  }

  const canWithdraw =
    !isAdmin &&
    Boolean(report) &&
    user?.id === report?.reporterId &&
    !closed &&
    !confirmingDelete;

  return (
    <Dialog
      open={Boolean(reportId)}
      onOpenChange={(open) => {
        if (!open) {
          setConfirmingDelete(false);
          onClose();
        }
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto rounded-2xl sm:max-w-2xl">
        {isPending ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            Loading report…
          </p>
        ) : isError || !report ? (
          <p className="py-10 text-center text-sm text-red-600">
            {getApiErrorMessage(error, "Failed to load this report.")}
          </p>
        ) : (
          <>
            <DialogHeader>
              <div className="flex flex-wrap items-center gap-2">
                <DialogTitle className="normal-case tracking-normal">
                  {report.reason}
                </DialogTitle>
                <AdminStatusBadge status={report.status} />
              </div>
              <DialogDescription>
                About {getReportTargetLabel(report)} · submitted{" "}
                {formatReportDateTime(report.createdAt)}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <Fact label="Target">
                  {report.property
                    ? `“${report.property.title}” · ${report.property.city}`
                    : report.reportedUser
                      ? `${getPartyName(report.reportedUser)} (${report.reportedUser.role})`
                      : report.booking
                        ? `Booking for “${report.booking.property.title}”`
                        : "—"}
                  {report.property && report.reportedUser && (
                    <span className="block text-xs text-muted-foreground">
                      Also reports user {getPartyName(report.reportedUser)}
                    </span>
                  )}
                </Fact>
                <Fact label="Reported user">
                  {report.reportedUser ? (
                    <>
                      {getPartyName(report.reportedUser) ||
                        report.reportedUser.email}
                      <span className="block text-xs text-muted-foreground">
                        {report.reportedUser.email}
                        {report.reportedUser.phone
                          ? ` · ${report.reportedUser.phone}`
                          : ""}
                      </span>
                    </>
                  ) : (
                    "—"
                  )}
                </Fact>
                <Fact label="Reporter">
                  {getPartyName(report.reporter) || report.reporter.role}
                  <span className="block text-xs text-muted-foreground">
                    {report.reporter.role}
                  </span>
                </Fact>
                <Fact label="Assignee">
                  {report.assignee
                    ? `${getPartyName(report.assignee) || report.assignee.email} · ${report.assignee.email}`
                    : "Not assigned yet"}
                </Fact>
                <Fact label="Submitted">
                  {formatReportDateTime(report.createdAt)}
                </Fact>
                <Fact label="Last updated">
                  {formatReportDateTime(report.updatedAt)}
                  {report.resolvedAt && (
                    <span className="block text-xs text-muted-foreground">
                      Closed {formatReportDateTime(report.resolvedAt)}
                    </span>
                  )}
                </Fact>
              </div>

              {report.details && (
                <Fact label="Details">
                  <p className="rounded-xl bg-[#f4f8f5] px-4 py-3 leading-6 whitespace-pre-wrap">
                    {report.details}
                  </p>
                </Fact>
              )}

              {report.resolution && (
                <Fact label="Resolution">
                  <p className="rounded-xl bg-[#f4f8f5] px-4 py-3 leading-6 whitespace-pre-wrap">
                    {report.resolution}
                  </p>
                </Fact>
              )}

              {report.property && user && (
                <p className="text-xs text-muted-foreground">
                  Property:{" "}
                  {user.role === Role.SEEKER ? (
                    <Link
                      href={`${dashboardPathByRole[user.role]}/properties/${report.property.id}`}
                      className="font-medium text-[#176b5b] hover:underline"
                    >
                      {report.property.title}
                    </Link>
                  ) : (
                    report.property.title
                  )}
                  {report.booking && (
                    <>
                      {" "}
                      · Booking {report.booking.status} · move-in{" "}
                      {formatReportDateTime(report.booking.moveInDate)}
                    </>
                  )}
                </p>
              )}

              {/* Reporter withdraw */}
              {canWithdraw &&
                (confirmingDelete ? null : (
                  <div className="flex justify-end">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setConfirmingDelete(true)}
                      className="rounded-lg px-3 text-red-600 hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 aria-hidden="true" className="size-4" />
                      Withdraw report
                    </Button>
                  </div>
                ))}

              {/* Admin actions */}
              {isAdmin && !closed && (
                <>
                  <AssignReportForm
                    key={`assign-${report.id}-${report.assigneeId ?? ""}`}
                    report={report}
                  />
                  <UpdateReportStatusForm
                    key={`status-${report.id}-${report.status}`}
                    report={report}
                  />
                </>
              )}

              {(isAdmin || confirmingDelete) && (
                <div className="border-t border-[#eef3f0] pt-4">
                  {confirmingDelete ? (
                    <InlineConfirm
                      message={
                        isAdmin
                          ? "Delete this report permanently? This is audited and can't be undone."
                          : "Withdraw this report? It will be removed permanently."
                      }
                      confirmLabel="Yes, delete"
                      busy={isDeleting}
                      onConfirm={handleDelete}
                      onCancel={() => setConfirmingDelete(false)}
                    />
                  ) : (
                    <div className="flex justify-end">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setConfirmingDelete(true)}
                        className="rounded-lg px-3 text-red-600 hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 aria-hidden="true" className="size-4" />
                        Delete report
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

/** ADMIN: pick an admin assignee (assigning OPEN moves it to UNDER_REVIEW). */
function AssignReportForm({ report }: { report: Report }) {
  const { mutate: assignReport, isPending } = useAssignReport();
  const { data: adminsData } = useQuery({
    queryKey: ["reports", "admin-assignees"],
    queryFn: () => getAdminUsers({ role: Role.ADMIN, limit: 100 }),
  });
  const admins = adminsData?.data ?? [];

  const form = useForm({
    defaultValues: { assigneeId: report.assigneeId ?? "" },
    validators: { onSubmit: assignReportFormSchema },
    onSubmit: ({ value }) => {
      assignReport(
        { id: report.id, payload: { assigneeId: value.assigneeId } },
        {
          onSuccess: () =>
            toast.add({ title: "Report assigned", type: "success" }),
          onError: (err) => toastError(err, "Failed to assign this report."),
        },
      );
    },
  });

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        form.handleSubmit();
      }}
      className="rounded-xl border border-[#eef3f0] px-4 py-3"
    >
      <form.Field name="assigneeId">
        {(field) => {
          const isInvalid =
            field.state.meta.isTouched && !field.state.meta.isValid;
          return (
            <Field data-invalid={isInvalid}>
              <div className="flex flex-wrap items-end gap-2">
                <div className="min-w-56 flex-1">
                  <FieldLabel
                    className="text-[13px] font-semibold text-[#263b35]"
                    htmlFor={field.name}
                  >
                    Assign to admin
                  </FieldLabel>
                  <select
                    id={field.name}
                    name={field.name}
                    value={field.state.value}
                    onChange={(event) => field.handleChange(event.target.value)}
                    onBlur={field.handleBlur}
                    className={selectClassName}
                  >
                    <option value="" disabled>
                      Pick an admin…
                    </option>
                    {admins.map((admin) => (
                      <option key={admin.id} value={admin.id}>
                        {getPartyName(admin) || admin.email} ({admin.email})
                      </option>
                    ))}
                  </select>
                </div>
                <Button
                  type="submit"
                  disabled={isPending || !field.state.value}
                  className="rounded-xl bg-[#176b5b] px-4 text-white hover:bg-[#12594c]"
                >
                  {isPending ? (
                    <>
                      <Spinner /> Assigning…
                    </>
                  ) : (
                    "Assign"
                  )}
                </Button>
              </div>
              {isInvalid && <FieldError errors={field.state.meta.errors} />}
            </Field>
          );
        }}
      </form.Field>
    </form>
  );
}

/** ADMIN: move to UNDER_REVIEW / RESOLVED (resolution required) / DISMISSED. */
function UpdateReportStatusForm({ report }: { report: Report }) {
  const { mutate: updateStatus, isPending } = useUpdateReportStatus();
  const [statusValue, setStatusValue] = useState<string>(
    ReportStatus.UNDER_REVIEW,
  );
  const resolutionRequired = statusValue === ReportStatus.RESOLVED;

  const form = useForm({
    defaultValues: {
      status:
        ReportStatus.UNDER_REVIEW as UpdateReportStatusFormValues["status"],
      resolution: "",
    },
    validators: { onSubmit: updateReportStatusFormSchema },
    onSubmit: ({ value }) => {
      updateStatus(
        {
          id: report.id,
          payload: {
            status: value.status,
            resolution: value.resolution.trim() || undefined,
          },
        },
        {
          onSuccess: () => {
            toast.add({ title: "Report updated", type: "success" });
            form.reset();
          },
          onError: (err) => toastError(err, "Failed to update this report."),
        },
      );
    },
  });

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        form.handleSubmit();
      }}
      className="space-y-4 rounded-xl border border-[#eef3f0] px-4 py-3"
    >
      <FieldGroup className="gap-4">
        <form.Field name="status">
          {(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid;
            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel
                  className="text-[13px] font-semibold text-[#263b35]"
                  htmlFor={field.name}
                >
                  Move report to
                </FieldLabel>
                <select
                  id={field.name}
                  name={field.name}
                  value={statusValue}
                  onChange={(event) => {
                    setStatusValue(event.target.value);
                    field.handleChange(
                      event.target
                        .value as UpdateReportStatusFormValues["status"],
                    );
                  }}
                  onBlur={field.handleBlur}
                  className={selectClassName}
                >
                  <option value={ReportStatus.UNDER_REVIEW}>
                    Under review
                  </option>
                  <option value={ReportStatus.RESOLVED}>Resolved</option>
                  <option value={ReportStatus.DISMISSED}>Dismissed</option>
                </select>
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            );
          }}
        </form.Field>

        <form.Field name="resolution">
          {(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid;
            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel
                  className="text-[13px] font-semibold text-[#263b35]"
                  htmlFor={field.name}
                >
                  Resolution{" "}
                  <span className="font-normal">
                    {resolutionRequired
                      ? "(required to resolve)"
                      : "(optional)"}
                  </span>
                </FieldLabel>
                <Textarea
                  id={field.name}
                  name={field.name}
                  rows={3}
                  maxLength={2000}
                  placeholder={
                    resolutionRequired
                      ? "What action was taken? (shown to the reporter)"
                      : "Note for the outcome (optional)…"
                  }
                  value={field.state.value}
                  onChange={(event) => field.handleChange(event.target.value)}
                  onBlur={field.handleBlur}
                  className={textareaClassName}
                />
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            );
          }}
        </form.Field>
      </FieldGroup>

      <div className="flex justify-end">
        <Button
          type="submit"
          disabled={isPending}
          className="rounded-xl bg-[#176b5b] px-5 text-white hover:bg-[#12594c]"
        >
          {isPending ? (
            <>
              <Spinner /> Updating…
            </>
          ) : (
            "Update status"
          )}
        </Button>
      </div>
    </form>
  );
}
