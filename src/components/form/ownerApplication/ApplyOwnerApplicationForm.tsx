"use client";

import { useForm } from "@tanstack/react-form";
import { Send } from "lucide-react";
import { useState, type ChangeEvent } from "react";

import {
  fileInputClassName,
  inputClassName,
  textareaClassName,
  toastError,
  toastInvalidDocument,
} from "@/components/modules/owner-application/owner-application.shared";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { useApplyOwnerApplication } from "@/hooks";
import { OWNER_DOCUMENT_TYPES, type OwnerDocumentType } from "@/types";
import {
  MAX_DOCUMENTS_PER_TYPE,
  OWNER_DOCUMENT_ACCEPT,
  OWNER_DOCUMENT_TYPE_LABELS,
  validateDocumentFiles,
} from "@/utils";
import { applyOwnerApplicationFormSchema } from "@/validations";

export function ApplyOwnerApplicationForm() {
  const { mutate: apply, isPending } = useApplyOwnerApplication();
  const [filesByType, setFilesByType] = useState<
    Partial<Record<OwnerDocumentType, File[]>>
  >({});

  const form = useForm({
    defaultValues: { businessName: "", message: "" },
    validators: { onSubmit: applyOwnerApplicationFormSchema },
    onSubmit: ({ value }) => {
      // The form schema keeps both fields as strings; the API payload
      // sends empty strings as undefined (see applyOwnerApplicationSchema).
      const parsed = applyOwnerApplicationFormSchema.parse(value);
      apply(
        {
          payload: {
            businessName: parsed.businessName || undefined,
            message: parsed.message || undefined,
          },
          filesByType,
        },
        {
          onSuccess: (data) => {
            toast.add({
              title: "Application submitted",
              description: data.message,
              type: "success",
            });
            form.reset();
            setFilesByType({});
          },
          onError: (err) =>
            toastError(err, "Failed to submit your application."),
        },
      );
    },
  });

  function handleFiles(
    type: OwnerDocumentType,
    event: ChangeEvent<HTMLInputElement>,
  ) {
    const selected = Array.from(event.target.files ?? []);
    const message = validateDocumentFiles(selected);
    if (message) {
      toastInvalidDocument(message);
      event.target.value = "";
      return;
    }
    setFilesByType((prev) => ({ ...prev, [type]: selected }));
  }

  return (
    <section className="rounded-2xl border border-[#dce5df] bg-white p-6 shadow-sm shadow-[#153b2f]/5">
      <h2 className="text-base font-semibold text-[#172a25]">
        New owner application
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Documents are optional here and can be added later while your
        application is pending. PDF, DOC, or DOCX — up to{" "}
        {MAX_DOCUMENTS_PER_TYPE} files per type, 5 MB each.
      </p>
      <form
        className="mt-5"
        onSubmit={(e) => {
          e.preventDefault();
          form.handleSubmit();
        }}
      >
        <FieldGroup className="gap-5">
          <form.Field name="businessName">
            {(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel htmlFor={field.name}>
                    Business name (optional)
                  </FieldLabel>
                  <Input
                    id={field.name}
                    name={field.name}
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    onBlur={field.handleBlur}
                    maxLength={150}
                    placeholder="e.g. Ibrahim Housing Ltd."
                    className={inputClassName}
                  />
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              );
            }}
          </form.Field>

          <form.Field name="message">
            {(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel htmlFor={field.name}>
                    Message to the review team (optional)
                  </FieldLabel>
                  <Textarea
                    id={field.name}
                    name={field.name}
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    onBlur={field.handleBlur}
                    maxLength={2000}
                    rows={4}
                    placeholder="Tell us about yourself and the properties you want to list…"
                    className={textareaClassName}
                  />
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              );
            }}
          </form.Field>

          <div className="grid gap-4 sm:grid-cols-2">
            {OWNER_DOCUMENT_TYPES.map((type) => (
              <Field key={type}>
                <FieldLabel htmlFor={`apply-${type}`}>
                  {OWNER_DOCUMENT_TYPE_LABELS[type]}
                </FieldLabel>
                <Input
                  id={`apply-${type}`}
                  type="file"
                  multiple
                  accept={OWNER_DOCUMENT_ACCEPT}
                  onChange={(e) => handleFiles(type, e)}
                  className={fileInputClassName}
                />
                {(filesByType[type]?.length ?? 0) > 0 && (
                  <p className="text-xs text-muted-foreground">
                    {filesByType[type]?.length} file(s) selected
                  </p>
                )}
              </Field>
            ))}
          </div>

          <Button
            type="submit"
            disabled={isPending}
            className="h-12 w-full justify-between rounded-xl bg-[#176b5b] px-5 text-sm font-semibold text-white shadow-md shadow-[#176b5b]/15 hover:bg-[#12594c] sm:w-auto"
          >
            {isPending ? (
              <span className="flex items-center gap-2">
                <Spinner /> Submitting…
              </span>
            ) : (
              <>
                Submit application
                <Send aria-hidden="true" className="size-4" />
              </>
            )}
          </Button>
        </FieldGroup>
      </form>
    </section>
  );
}
