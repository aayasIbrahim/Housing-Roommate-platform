"use client";

import { useForm } from "@tanstack/react-form";
import { UserRound } from "lucide-react";

import { toastError } from "@/components/modules/owner-application/owner-application.shared";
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
import { useUpdateMyInfo } from "@/hooks";
import type { MeUser, UpdateMePayload } from "@/types";
import { updateMeFormSchema } from "@/validations/profile.validation";

/** Every form input stays a string; conversion happens on submit. */
interface FormState {
  firstName: string;
  middleName: string;
  lastName: string;
  phone: string;
}

const inputClassName =
  "h-12 rounded-xl border-[#dce5df] bg-white px-3.5 shadow-sm shadow-[#153b2f]/[0.03] placeholder:text-[#a0ada6] focus-visible:border-[#38836d] focus-visible:ring-[#38836d]/15";

/** Form values -> PATCH /users/me payload (empty optional fields clear via null). */
function toUpdatePayload(values: FormState): UpdateMePayload {
  const parsed = updateMeFormSchema.parse({
    firstName: values.firstName.trim(),
    middleName: values.middleName.trim(),
    lastName: values.lastName.trim(),
    phone: values.phone.trim(),
  });
  return {
    firstName: parsed.firstName,
    middleName: parsed.middleName || null,
    lastName: parsed.lastName || null,
    phone: parsed.phone || null,
  };
}

/**
 * Account basics form (TanStack Form + Zod): first/middle/last name and
 * phone — the fields the backend keeps on the User row (PATCH /users/me).
 * Email is display-only here (change-email is a separate auth flow).
 */
export function AccountForm({ user }: { user: MeUser }) {
  const { mutate: updateMyInfo, isPending } = useUpdateMyInfo();

  const form = useForm({
    // Remount per user-object version (key on the parent) so defaults reset
    // after a save/delete round-trip.
    defaultValues: {
      firstName: user.firstName ?? "",
      middleName: user.middleName ?? "",
      lastName: user.lastName ?? "",
      phone: user.phone ?? "",
    } satisfies FormState,
    validators: {
      onSubmit: updateMeFormSchema,
    },
    onSubmit: ({ value }) => {
      updateMyInfo(toUpdatePayload(value), {
        onSuccess: () =>
          toast.add({ title: "Account updated", type: "success" }),
        onError: (err) => toastError(err, "Failed to update your account."),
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
      <FieldGroup className="gap-4">
        <div className="grid gap-4 sm:grid-cols-3">
          <form.Field name="firstName">
            {(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel
                    className="text-[13px] font-semibold text-[#263b35]"
                    htmlFor={field.name}
                  >
                    First name
                  </FieldLabel>
                  <Input
                    id={field.name}
                    name={field.name}
                    value={field.state.value}
                    onChange={(event) => field.handleChange(event.target.value)}
                    onBlur={field.handleBlur}
                    className={inputClassName}
                  />
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              );
            }}
          </form.Field>

          <form.Field name="middleName">
            {(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel
                    className="text-[13px] font-semibold text-[#263b35]"
                    htmlFor={field.name}
                  >
                    Middle name <span className="font-normal">(optional)</span>
                  </FieldLabel>
                  <Input
                    id={field.name}
                    name={field.name}
                    value={field.state.value}
                    onChange={(event) => field.handleChange(event.target.value)}
                    onBlur={field.handleBlur}
                    className={inputClassName}
                  />
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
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
                  <FieldLabel
                    className="text-[13px] font-semibold text-[#263b35]"
                    htmlFor={field.name}
                  >
                    Last name <span className="font-normal">(optional)</span>
                  </FieldLabel>
                  <Input
                    id={field.name}
                    name={field.name}
                    value={field.state.value}
                    onChange={(event) => field.handleChange(event.target.value)}
                    onBlur={field.handleBlur}
                    className={inputClassName}
                  />
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              );
            }}
          </form.Field>
        </div>

        <form.Field name="phone">
          {(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid;
            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel
                  className="text-[13px] font-semibold text-[#263b35]"
                  htmlFor={field.name}
                >
                  Phone <span className="font-normal">(optional)</span>
                </FieldLabel>
                <Input
                  id={field.name}
                  name={field.name}
                  type="tel"
                  placeholder="+880 1XXX-XXXXXX"
                  value={field.state.value}
                  onChange={(event) => field.handleChange(event.target.value)}
                  onBlur={field.handleBlur}
                  className={inputClassName}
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
              <Spinner /> Saving…
            </>
          ) : (
            <>
              <UserRound aria-hidden="true" className="size-4" />
              Save account info
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
