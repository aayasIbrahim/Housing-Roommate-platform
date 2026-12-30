"use client";

import { useForm } from "@tanstack/react-form";
import { ArrowRight, Mail } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

import { PasswordInput } from "@/components/form/auth/password-input";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import { useResetPassword } from "@/hooks";
import { getApiErrorMessage } from "@/lib/api-error";
import { resetPasswordFormSchema, resetPasswordSchema } from "@/validations";

/**
 * Step 2 of password recovery: the OTP from the email plus a new password.
 * The `?email=` query param (set by ForgotPasswordForm) prefills the email.
 * Note: the backend's /resend-otp endpoint is only for email verification,
 * so an expired code means going back to /forgot-password for a new one.
 *
 * A page using this form must wrap it in <Suspense> (useSearchParams).
 */
function ResetPasswordForm({ defaultEmail = "" }: { defaultEmail?: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { mutate: resetPassword, isPending } = useResetPassword();
  const form = useForm({
    defaultValues: {
      email: defaultEmail || searchParams.get("email") || "",
      otp: "",
      newPassword: "",
      confirmPassword: "",
    },
    validators: {
      onSubmit: resetPasswordFormSchema,
    },
    onSubmit: ({ value }) => {
      // Send only the API payload — confirmPassword stays in the form.
      const payload = resetPasswordSchema.parse({
        email: value.email,
        otp: value.otp,
        newPassword: value.newPassword,
      });
      resetPassword(payload, {
        onSuccess: (res) => {
          toast.add({
            title: "Password reset",
            description:
              res.message ||
              "Password reset successful. Please login with your new password.",
            type: "success",
          });
          router.push("/login");
        },
        onError: (err) => {
          toast.add({
            title: "Reset failed",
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
          Set a new password
        </p>
        <h1 className="text-[34px] font-semibold leading-tight tracking-tight text-[#172a25]">
          Reset your password
        </h1>
        <p className="text-[15px] leading-6 text-muted-foreground">
          Enter the 6-digit code from your email and choose a new password.
        </p>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          form.handleSubmit();
        }}
      >
        <FieldGroup className="gap-5">
          <form.Field name="email">
            {(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel
                    className="text-[13px] font-semibold text-[#263b35]"
                    htmlFor={field.name}
                  >
                    Email address
                  </FieldLabel>
                  <div className="relative">
                    <Mail
                      aria-hidden="true"
                      className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[#7c8c85]"
                    />
                    <Input
                      id={field.name}
                      name={field.name}
                      type="email"
                      placeholder="you@example.com"
                      onChange={(e) => field.handleChange(e.target.value)}
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      autoComplete="email"
                      className="h-12 rounded-xl border-[#dce5df] bg-white pl-10 pr-3.5 shadow-sm shadow-[#153b2f]/[0.03] placeholder:text-[#a0ada6] focus-visible:border-[#38836d] focus-visible:ring-[#38836d]/15"
                    />
                  </div>
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              );
            }}
          </form.Field>

          <form.Field name="otp">
            {(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel
                    className="text-[13px] font-semibold text-[#263b35]"
                    htmlFor={field.name}
                  >
                    Verification code
                  </FieldLabel>
                  <InputOTP
                    id={field.name}
                    maxLength={6}
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    value={field.state.value}
                    onChange={(value) => field.handleChange(value)}
                    onBlur={field.handleBlur}
                    aria-invalid={isInvalid}
                  >
                    <InputOTPGroup>
                      {Array.from({ length: 6 }).map((_, index) => (
                        // biome-ignore lint/suspicious/noArrayIndexKey: <explanation>
                        <InputOTPSlot key={index} index={index} />
                      ))}
                    </InputOTPGroup>
                  </InputOTP>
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

          <form.Field name="confirmPassword">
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
                  Resetting password
                </span>
              </>
            ) : (
              "Reset password"
            )}
            {!isPending && <ArrowRight aria-hidden="true" className="size-4" />}
          </Button>
        </FieldGroup>
      </form>
      <div className="mt-7 text-center text-sm text-muted-foreground">
        Code expired or never arrived?{" "}
        <Link
          href="/forgot-password"
          className="font-semibold text-[#176b5b] underline decoration-[#9fc5b2] underline-offset-4 transition-colors hover:text-[#104c40]"
        >
          Request a new code
        </Link>
      </div>
    </div>
  );
}

export default ResetPasswordForm;
