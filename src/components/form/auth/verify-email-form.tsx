"use client";

import { useForm } from "@tanstack/react-form";
import { ArrowRight, Mail } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";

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
import { useResendOtp, useVerifyAccount } from "@/hooks";
import { getApiErrorMessage } from "@/lib/api-error";
import { resolvePostLoginPath } from "@/utils";
import { resendOtpSchema, verifyEmailSchema } from "@/validations";

const inputClassName =
  "h-12 rounded-xl border-[#dce5df] bg-white pl-10 pr-3.5 shadow-sm shadow-[#153b2f]/[0.03] placeholder:text-[#a0ada6] focus-visible:border-[#38836d] focus-visible:ring-[#38836d]/15";
const labelClassName = "text-[13px] font-semibold text-[#263b35]";

/**
 * The step right after registration: enter the 6-digit code sent to the
 * email. On success the backend also logs the user in (sets auth cookies),
 * so we go straight home. The `?email=` query param (set by
 * RegistrationForm) prefills the email field.
 *
 * A page using this form must wrap it in <Suspense> (useSearchParams).
 */
function VerifyEmailForm({ defaultEmail = "" }: { defaultEmail?: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { mutate: verifyAccount, isPending } = useVerifyAccount();
  const { mutate: resendOtp, isPending: isResending } = useResendOtp();
  const form = useForm({
    defaultValues: {
      email: defaultEmail || searchParams.get("email") || "",
      otp: "",
    },
    validators: {
      onSubmit: verifyEmailSchema,
    },
    onSubmit: ({ value }) => {
      const payload = verifyEmailSchema.parse(value);
      verifyAccount(payload, {
        onSuccess: (res) => {
          toast.add({
            title: "Email verified",
            description:
              res.message ||
              "Email verified successfully. You are now logged in.",
            type: "success",
          });
          router.push(resolvePostLoginPath(res.data.user, null));
        },
        onError: (err) => {
          toast.add({
            title: "Verification failed",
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

  const handleResendOtp = () => {
    const parsed = resendOtpSchema.safeParse({
      email: form.getFieldValue("email"),
    });
    if (!parsed.success) {
      toast.add({
        title: "Invalid email",
        description:
          parsed.error.issues[0]?.message ||
          "Please provide a valid email address",
        type: "error",
      });
      return;
    }
    resendOtp(parsed.data, {
      onSuccess: (res) => {
        toast.add({
          title: "Code sent",
          description: res.message || "A new OTP has been sent to your email.",
          type: "success",
        });
      },
      onError: (err) => {
        // e.g. the backend's 60-second resend cooldown message.
        toast.add({
          title: "Could not resend code",
          description: getApiErrorMessage(
            err,
            "Something went wrong. Please try again",
          ),
          type: "error",
        });
      },
    });
  };

  return (
    <div className="w-full">
      <div className="mb-9 space-y-3">
        <p className="inline-flex items-center gap-2 text-sm font-semibold text-[#176b5b]">
          <span className="size-1.5 rounded-full bg-[#3d9a77]" />
          Verify your email
        </p>
        <h1 className="text-[34px] font-semibold leading-tight tracking-tight text-[#172a25]">
          Check your inbox
        </h1>
        <p className="text-[15px] leading-6 text-muted-foreground">
          Enter the 6-digit code we sent to your email to finish creating
          your account.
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
                  <FieldLabel className={labelClassName} htmlFor={field.name}>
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
                      className={inputClassName}
                    />
                  </div>
                  {isInvalid && (
                    <FieldError errors={field.state.meta.errors} />
                  )}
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
                  <FieldLabel className={labelClassName} htmlFor={field.name}>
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
                        <InputOTPSlot key={index} index={index} />
                      ))}
                    </InputOTPGroup>
                  </InputOTP>
                  {isInvalid && (
                    <FieldError errors={field.state.meta.errors} />
                  )}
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
                  Verifying
                </span>
              </>
            ) : (
              "Verify email"
            )}
            {!isPending && <ArrowRight aria-hidden="true" className="size-4" />}
          </Button>
        </FieldGroup>
      </form>
      <div className="mt-7 text-center text-sm text-muted-foreground">
        Didn&apos;t get the code?{" "}
        <button
          type="button"
          onClick={handleResendOtp}
          disabled={isResending}
          className="font-semibold text-[#176b5b] underline decoration-[#9fc5b2] underline-offset-4 transition-colors hover:text-[#104c40] disabled:opacity-60"
        >
          {isResending ? "Resending..." : "Resend OTP"}
        </button>
      </div>
    </div>
  );
}

export default VerifyEmailForm;
