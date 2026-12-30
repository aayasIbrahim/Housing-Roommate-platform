"use client";

import { useForm } from "@tanstack/react-form";
import { Flag } from "lucide-react";

import { REPORT_REASON_PRESETS } from "@/components/modules/report/report.shared";
import {
  selectClassName,
  toastError,
} from "@/components/modules/owner-application/owner-application.shared";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { useCreateReport } from "@/hooks";
import type { CreateReportPayload } from "@/types";
import { reportFormSchema } from "@/validations/report.validation";

/** What is being reported — at least one target, mirroring the backend rule. */
export interface ReportTargets {
  reportedUserId?: string;
  propertyId?: string;
  bookingId?: string;
}

/** Every form input stays a string; conversion happens on submit. */
interface FormState {
  reasonPreset: string;
  customReason: string;
  details: string;
}

const textareaClassName =
  "rounded-xl border-[#dce5df] bg-white px-3.5 shadow-sm shadow-[#153b2f]/[0.03] focus-visible:border-[#38836d] focus-visible:ring-[#38836d]/15";

/** Form values -> POST /reports payload (preset text becomes the reason). */
function toCreatePayload(
  targets: ReportTargets,
  values: FormState,
): CreateReportPayload {
  const parsed = reportFormSchema.parse(values);
  return {
    ...targets,
    reason:
      parsed.reasonPreset === "Other"
        ? parsed.customReason.trim()
        : parsed.reasonPreset,
    details: parsed.details.trim() || undefined,
  };
}

/**
 * File-a-report form (TanStack Form + Zod), used in a dialog opened from a
 * property, booking or conversation. The backend notifies every admin and
 * rejects an identical still-open report from the same reporter.
 */
export function ReportForm({
  targets,
  targetLabel,
  onSuccess,
  onCancel,
}: {
  targets: ReportTargets;
  /** Human label of the target, shown in the summary box ("the booking …"). */
  targetLabel: string;
  /** Called after the report is submitted (e.g. close the dialog). */
  onSuccess?: () => void;
  /** When given, a Cancel button closes without submitting. */
  onCancel?: () => void;
}) {
  const { mutate: createReport, isPending } = useCreateReport();

  const form = useForm({
    defaultValues: {
      reasonPreset: "",
      customReason: "",
      details: "",
    } satisfies FormState,
    validators: {
      onSubmit: reportFormSchema,
    },
    onSubmit: ({ value }) => {
      createReport(toCreatePayload(targets, value), {
        onSuccess: () => {
          toast.add({
            title: "Report submitted",
            description:
              "Our moderation team has been notified. You can track it under My Reports.",
            type: "success",
          });
          onSuccess?.();
        },
        onError: (err) => toastError(err, "Failed to submit the report."),
      });
    },
  });

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        form.handleSubmit();
      }}
      className="space-y-5"
    >
      <div className="rounded-xl bg-[#f4f8f5] px-4 py-3 text-sm text-[#263b35]">
        <p className="flex items-center gap-2 font-semibold text-[#172a25]">
          <Flag aria-hidden="true" className="size-4 text-[#176b5b]" />
          Reporting {targetLabel}
        </p>
        <p className="mt-1 text-xs leading-5 text-[#40554d]">
          Reports go to the moderation team. The person you report is not told
          who filed it.
        </p>
      </div>

      <FieldGroup className="gap-4">
        <form.Field name="reasonPreset">
          {(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid;
            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel
                  className="text-[13px] font-semibold text-[#263b35]"
                  htmlFor={field.name}
                >
                  Reason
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
                    Pick a reason…
                  </option>
                  {REPORT_REASON_PRESETS.map((preset) => (
                    <option key={preset} value={preset}>
                      {preset}
                    </option>
                  ))}
                </select>
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            );
          }}
        </form.Field>

        <form.Subscribe selector={(state) => state.values.reasonPreset}>
          {(reasonPreset) =>
            reasonPreset === "Other" && (
              <form.Field name="customReason">
                {(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid;
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel
                        className="text-[13px] font-semibold text-[#263b35]"
                        htmlFor={field.name}
                      >
                        Describe the reason
                      </FieldLabel>
                      <Textarea
                        id={field.name}
                        name={field.name}
                        rows={2}
                        maxLength={100}
                        placeholder="In your own words (up to 100 characters)…"
                        value={field.state.value}
                        onChange={(event) =>
                          field.handleChange(event.target.value)
                        }
                        onBlur={field.handleBlur}
                        className={textareaClassName}
                      />
                      {isInvalid && (
                        <FieldError errors={field.state.meta.errors} />
                      )}
                    </Field>
                  );
                }}
              </form.Field>
            )
          }
        </form.Subscribe>

        <form.Field name="details">
          {(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid;
            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel
                  className="text-[13px] font-semibold text-[#263b35]"
                  htmlFor={field.name}
                >
                  Details <span className="font-normal">(optional)</span>
                </FieldLabel>
                <Textarea
                  id={field.name}
                  name={field.name}
                  rows={4}
                  maxLength={2000}
                  placeholder="Anything the review team should know — dates, what was said, links…"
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

      <div className="flex flex-wrap justify-end gap-2">
        {onCancel && (
          <Button
            type="button"
            variant="outline"
            disabled={isPending}
            onClick={onCancel}
            className="rounded-xl px-4"
          >
            Cancel
          </Button>
        )}
        <Button
          type="submit"
          disabled={isPending}
          className="rounded-xl bg-[#176b5b] px-5 text-white hover:bg-[#12594c]"
        >
          {isPending ? (
            <>
              <Spinner /> Submitting…
            </>
          ) : (
            <>
              <Flag aria-hidden="true" className="size-4" />
              Submit report
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
