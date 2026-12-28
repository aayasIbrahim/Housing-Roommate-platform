"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "@tanstack/react-form";
import { ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";

import { PasswordInput } from "@/components/form/auth/password-input";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import { meQueryKey, useChangePassword } from "@/hooks";
import { getApiErrorMessage } from "@/lib/api-error";
import { changePasswordFormSchema, changePasswordSchema } from "@/validations";

/**
 * For a logged-in user (the backend endpoint requires auth). The confirm
 * field is UI-only — only currentPassword + newPassword are sent.
 */
function ChangePasswordForm() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { mutate: changePassword, isPending } = useChangePassword();
  const form = useForm({
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmNewPassword: "",
    },
    validators: {
      onSubmit: changePasswordFormSchema,
    },
    onSubmit: ({ value }) => {
      const payload = changePasswordSchema.parse({
        currentPassword: value.currentPassword,
        newPassword: value.newPassword,
      });
      changePassword(payload, {
        onSuccess: () => {
          toast.add({
            title: "Password changed",
            description: "Please sign in again with your new password.",
            type: "success",
          });
          form.reset();
          // The backend revokes all tokens issued before the change
          // (passwordChangedAt), so this session is dead — drop the
          // cached user and send them to login with the new password.
          queryClient.removeQueries({ queryKey: meQueryKey });
          router.replace("/login");
        },
        onError: (err) => {
          toast.add({
            title: "Change failed",
            description: getApiErrorMessage(
              err,
              "Something went wrong. Please try again",
            ),
            type: "error",
          });
        },
      });
    },
  });
  return (
    <div className="w-full">
      <div className="mb-9 space-y-3">
        <p className="inline-flex items-center gap-2 text-sm font-semibold text-[#176b5b]">
          <span className="size-1.5 rounded-full bg-[#3d9a77]" />
          Account security
        </p>
        <h1 className="text-[34px] font-semibold leading-tight tracking-tight text-[#172a25]">
          Change password
        </h1>
        <p className="text-[15px] leading-6 text-muted-foreground">
          Confirm your current password, then choose a new one.
        </p>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          form.handleSubmit();
        }}
      >
        <FieldGroup className="gap-5">
          <form.Field name="currentPassword">
            {(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel
                    className="text-[13px] font-semibold text-[#263b35]"
                    htmlFor={field.name}
                  >
                    Current password
                  </FieldLabel>
                  <PasswordInput
                    id={field.name}
                    name={field.name}
                    value={field.state.value}
                    onChange={(value) => field.handleChange(value)}
                    onBlur={field.handleBlur}
                    autoComplete="current-password"
                  />
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              );
            }}
          </form.Field>

          <form.Field name="newPassword">
            {(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel
                    className="text-[13px] font-semibold text-[#263b35]"
                    htmlFor={field.name}
                  >
                    New password
                  </FieldLabel>
                  <PasswordInput
                    id={field.name}
                    name={field.name}
                    value={field.state.value}
                    placeholder="At least 8 characters"
                    onChange={(value) => field.handleChange(value)}
                    onBlur={field.handleBlur}
                    autoComplete="new-password"
                  />
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              );
            }}
          </form.Field>

          <form.Field name="confirmNewPassword">
            {(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel
                    className="text-[13px] font-semibold text-[#263b35]"
                    htmlFor={field.name}
                  >
                    Confirm new password
                  </FieldLabel>
                  <PasswordInput
                    id={field.name}
                    name={field.name}
                    value={field.state.value}
                    placeholder="Repeat your new password"
                    onChange={(value) => field.handleChange(value)}
                    onBlur={field.handleBlur}
                    autoComplete="new-password"
                  />
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              );
            }}
          </form.Field>

          <Button
            disabled={isPending}
            type="submit"
            className="mt-1 h-12 w-full justify-between rounded-xl bg-[#176b5b] px-5 text-sm font-semibold text-white shadow-md shadow-[#176b5b]/15 hover:bg-[#12594c]"
          >
            {isPending ? (
              <>
                <span className="flex items-center gap-2">
                  <Spinner />
                  Changing password
                </span>
              </>
            ) : (
              "Change password"
            )}
            {!isPending && <ArrowRight aria-hidden="true" className="size-4" />}
          </Button>
        </FieldGroup>
      </form>
    </div>
  );
}

export default ChangePasswordForm;
