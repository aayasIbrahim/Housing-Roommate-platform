"use client";

import { useForm } from "@tanstack/react-form";
import { ArrowRight, Mail, Phone, User } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";


import { GoogleLoginComponent } from "@/components/modules/google-login/googleLogin";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import { useRegistration } from "@/hooks";
import { getApiErrorMessage } from "@/lib/api-error";
import { registerFormSchema, registerSchema } from "@/validations";
import type { z } from "zod";
import { PasswordInput } from "./password-input";

const inputClassName =
  "h-12 rounded-xl border-[#dce5df] bg-white pl-10 pr-3.5 shadow-sm shadow-[#153b2f]/[0.03] placeholder:text-[#a0ada6] focus-visible:border-[#38836d] focus-visible:ring-[#38836d]/15";
const labelClassName = "text-[13px] font-semibold text-[#263b35]";

/**
 * Creates an unverified SEEKER account. The backend sends a verification
 * OTP and does not log the user in, so on success we continue to the
 * verify-email form with the email filled in.
 */
function RegistrationForm() {
  const router = useRouter();
  const { mutate: registration, isPending } = useRegistration();
  // z.input keeps the optional fields optional in the form value type, so
  // it matches registerSchema; they start undefined, not "".
  const defaultValues: z.input<typeof registerFormSchema> = {
    firstName: "",
    email: "",
    password: "",
    confirmPassword: "",
  };
  const form = useForm({
    defaultValues,
    validators: {
      onSubmit: registerFormSchema,
    },
    onSubmit: ({ value }) => {
      // Parse so names/email are trimmed (and email lowercased), and empty
      // optional fields become undefined instead of being sent as "".
      const payload = registerSchema.parse(value);
      registration(payload, {
        onSuccess: (res) => {
          toast.add({
            title: "Account created",
            description:
              res.message ||
              "Registration successful. Please verify your email with the OTP we sent.",
            type: "success",
          });
          router.push(
            `/verify-email?email=${encodeURIComponent(payload.email)}`,
          );
        },
        onError: (err) => {
          toast.add({
            title: "Registration failed",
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
          Create your account
        </p>
        <h1 className="text-[34px] font-semibold leading-tight tracking-tight text-[#172a25]">
          Create an account
        </h1>
        <p className="text-[15px] leading-6 text-muted-foreground">
          Join as a room seeker — verify your email and start finding your
          next home.
        </p>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          form.handleSubmit();
        }}
      >
        <FieldGroup className="gap-5">
          <form.Field name="firstName">
            {(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel className={labelClassName} htmlFor={field.name}>
                    First name
                  </FieldLabel>
                  <div className="relative">
                    <User
                      aria-hidden="true"
                      className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[#7c8c85]"
                    />
                    <Input
                      id={field.name}
                      name={field.name}
                      type="text"
                      placeholder="Your first name"
                      onChange={(e) => field.handleChange(e.target.value)}
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      autoComplete="given-name"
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

          <div className="grid gap-5 sm:grid-cols-2">
            <form.Field name="middleName">
              {(field) => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid;
                return (
                  <Field data-invalid={isInvalid}>
                    <div className="flex items-center justify-between">
                      <FieldLabel
                        className={labelClassName}
                        htmlFor={field.name}
                      >
                        Middle name
                      </FieldLabel>
                      <span className="text-xs text-muted-foreground">
                        Optional
                      </span>
                    </div>
                    <div className="relative">
                      <User
                        aria-hidden="true"
                        className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[#7c8c85]"
                      />
                      <Input
                        id={field.name}
                        name={field.name}
                        type="text"
                        placeholder="Middle name"
                        onChange={(e) => field.handleChange(e.target.value)}
                        value={field.state.value ?? ""}
                        onBlur={field.handleBlur}
                        autoComplete="additional-name"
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

            <form.Field name="lastName">
              {(field) => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid;
                return (
                  <Field data-invalid={isInvalid}>
                    <div className="flex items-center justify-between">
                      <FieldLabel
                        className={labelClassName}
                        htmlFor={field.name}
                      >
                        Last name
                      </FieldLabel>
                      <span className="text-xs text-muted-foreground">
                        Optional
                      </span>
                    </div>
                    <div className="relative">
                      <User
                        aria-hidden="true"
                        className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[#7c8c85]"
                      />
                      <Input
                        id={field.name}
                        name={field.name}
                        type="text"
                        placeholder="Last name"
                        onChange={(e) => field.handleChange(e.target.value)}
                        value={field.state.value ?? ""}
                        onBlur={field.handleBlur}
                        autoComplete="family-name"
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
          </div>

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

          <form.Field name="phone">
            {(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field data-invalid={isInvalid}>
                  <div className="flex items-center justify-between">
                    <FieldLabel
                      className={labelClassName}
                      htmlFor={field.name}
                    >
                      Phone number
                    </FieldLabel>
                    <span className="text-xs text-muted-foreground">
                      Optional
                    </span>
                  </div>
                  <div className="relative">
                    <Phone
                      aria-hidden="true"
                      className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[#7c8c85]"
                    />
                    <Input
                      id={field.name}
                      name={field.name}
                      type="tel"
                      placeholder="+880 1XXX-XXXXXX"
                      onChange={(e) => field.handleChange(e.target.value)}
                      value={field.state.value ?? ""}
                      onBlur={field.handleBlur}
                      autoComplete="tel"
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

          <form.Field name="password">
            {(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel className={labelClassName} htmlFor={field.name}>
                    Password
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
                  {isInvalid && (
                    <FieldError errors={field.state.meta.errors} />
                  )}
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
                  <FieldLabel className={labelClassName} htmlFor={field.name}>
                    Confirm password
                  </FieldLabel>
                  <PasswordInput
                    id={field.name}
                    name={field.name}
                    value={field.state.value}
                    placeholder="Repeat your password"
                    onChange={(value) => field.handleChange(value)}
                    onBlur={field.handleBlur}
                    autoComplete="new-password"
                  />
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
                  Creating account
                </span>
              </>
            ) : (
              "Create account"
            )}
            {!isPending && <ArrowRight aria-hidden="true" className="size-4" />}
          </Button>
        </FieldGroup>
        <FieldSeparator className="my-1 text-xs">
          or continue with
        </FieldSeparator>
        <div className="flex justify-center [&>div]:max-w-full">
          <GoogleLoginComponent />
        </div>
      </form>
      <div className="mt-7 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-[#176b5b] underline decoration-[#9fc5b2] underline-offset-4 transition-colors hover:text-[#104c40]"
        >
          Sign in
        </Link>
      </div>
    </div>
  );
}

export default RegistrationForm;
