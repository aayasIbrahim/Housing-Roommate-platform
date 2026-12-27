"use client";

import { useForm } from "@tanstack/react-form";
import { ArrowRight, Mail } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import { useForgotPassword } from "@/hooks";
import { getApiErrorMessage } from "@/lib/api-error";
import { forgotPasswordSchema } from "@/validations";

/**
 * Step 1 of password recovery: enter the account email and the backend
 * sends a 6-digit OTP. The backend always answers with the same generic
 * message (so it cannot be used to probe which emails exist), so on
 * success we simply continue to the reset form with the email filled in.
 */
function ForgotPasswordForm() {
  const router = useRouter();
  const { mutate: forgotPassword, isPending } = useForgotPassword();
  const form = useForm({
    defaultValues: {
      email: "",
    },
    validators: {
      onSubmit: forgotPasswordSchema,
    },
    onSubmit: ({ value }) => {
      const payload = forgotPasswordSchema.parse(value);
      forgotPassword(payload, {
        onSuccess: (res) => {
          toast.add({
            title: "Check your email",
            description:
              res.message ||
              "If an account exists with this email, an OTP has been sent.",
            type: "success",
          });
          router.push(
            `/reset-password?email=${encodeURIComponent(payload.email)}`,
          );
        },
        onError: (err) => {
          toast.add({
            title: "Request failed",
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
          Password recovery
        </p>
        <h1 className="text-[34px] font-semibold leading-tight tracking-tight text-[#172a25]">
          Forgot your password?
        </h1>
        <p className="text-[15px] leading-6 text-muted-foreground">
          Enter the email of your account and we&apos;ll send you a 6-digit
          code to reset it.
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
                  Sending code
                </span>
              </>
            ) : (
              "Send OTP"
            )}
            {!isPending && <ArrowRight aria-hidden="true" className="size-4" />}
          </Button>
        </FieldGroup>
      </form>
      <div className="mt-7 text-center text-sm text-muted-foreground">
        Remembered it?{" "}
        <Link
          href="/login"
          className="font-semibold text-[#176b5b] underline decoration-[#9fc5b2] underline-offset-4 transition-colors hover:text-[#104c40]"
        >
          Back to sign in
        </Link>
      </div>
    </div>
  );
}

export default ForgotPasswordForm;
