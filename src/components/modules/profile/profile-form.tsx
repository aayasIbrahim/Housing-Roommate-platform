"use client";

import { useForm } from "@tanstack/react-form";
import { Save } from "lucide-react";

import {
  BOOLEAN_SELECT_OPTIONS,
  GENDER_LABELS,
  profileToFormValues,
} from "@/components/modules/profile/profile.shared";
import { PROPERTY_TYPE_LABELS } from "@/components/modules/property/property.shared";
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
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { useUpsertMyProfile } from "@/hooks";
import {
  Gender,
  PropertyType,
  type UpsertProfilePayload,
  type UserProfileDetails,
} from "@/types";
import {
  profileFormSchema,
  type ProfileFormValues,
} from "@/validations/profile.validation";

const inputClassName =
  "h-12 rounded-xl border-[#dce5df] bg-white px-3.5 shadow-sm shadow-[#153b2f]/[0.03] placeholder:text-[#a0ada6] focus-visible:border-[#38836d] focus-visible:ring-[#38836d]/15";
const textareaClassName =
  "rounded-xl border-[#dce5df] bg-white px-3.5 shadow-sm shadow-[#153b2f]/[0.03] focus-visible:border-[#38836d] focus-visible:ring-[#38836d]/15";

/** Form values -> PUT /profiles/me payload (empty fields clear via null). */
function toUpsertPayload(values: ProfileFormValues): UpsertProfilePayload {
  const parsed = profileFormSchema.parse(values);
  const bool = (value: string) => (value === "" ? null : value === "true");
  return {
    bio: parsed.bio || null,
    gender: parsed.gender ? (parsed.gender as Gender) : null,
    occupation: parsed.occupation || null,
    university: parsed.university || null,
    hasPets: bool(parsed.hasPets),
    isSmoker: bool(parsed.isSmoker),
    preferredPropertyType: parsed.preferredPropertyType
      ? (parsed.preferredPropertyType as PropertyType)
      : null,
    preferredCity: parsed.preferredCity || null,
    budgetMin: parsed.budgetMin ? Number(parsed.budgetMin) : null,
    budgetMax: parsed.budgetMax ? Number(parsed.budgetMax) : null,
    moveInDate: parsed.moveInDate
      ? new Date(parsed.moveInDate).toISOString()
      : null,
    languages: parsed.languages
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean),
  };
}

/**
 * Own-profile preferences form (TanStack Form + Zod): bio, personal facts
 * and roommate preferences saved with PUT /profiles/me. Saving sends the
 * whole form — blank fields clear their stored values (explicit null).
 * Remount with a new `key` when the loaded profile changes (after save or
 * delete) so the defaults reset.
 */
export function ProfileForm({
  profile,
}: {
  profile: UserProfileDetails | null;
}) {
  const { mutate: upsertProfile, isPending } = useUpsertMyProfile();

  const form = useForm({
    defaultValues: profileToFormValues(profile),
    validators: {
      onSubmit: profileFormSchema,
    },
    onSubmit: ({ value }) => {
      upsertProfile(toUpsertPayload(value), {
        onSuccess: () => toast.add({ title: "Profile saved", type: "success" }),
        onError: (err) => toastError(err, "Failed to save your profile."),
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
        <form.Field name="bio">
          {(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid;
            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel
                  className="text-[13px] font-semibold text-[#263b35]"
                  htmlFor={field.name}
                >
                  Bio <span className="font-normal">(optional)</span>
                </FieldLabel>
                <Textarea
                  id={field.name}
                  name={field.name}
                  rows={4}
                  maxLength={2000}
                  placeholder="Tell owners/roommates a little about yourself and the stay you are looking for…"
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

        <div className="grid gap-4 sm:grid-cols-2">
          <form.Field name="gender">
            {(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel
                    className="text-[13px] font-semibold text-[#263b35]"
                    htmlFor={field.name}
                  >
                    Gender
                  </FieldLabel>
                  <select
                    id={field.name}
                    name={field.name}
                    value={field.state.value}
                    onChange={(event) => field.handleChange(event.target.value)}
                    onBlur={field.handleBlur}
                    className={selectClassName}
                  >
                    <option value="">Not specified</option>
                    {Object.values(Gender).map((value) => (
                      <option key={value} value={value}>
                        {GENDER_LABELS[value]}
                      </option>
                    ))}
                  </select>
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              );
            }}
          </form.Field>

          <form.Field name="occupation">
            {(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel
                    className="text-[13px] font-semibold text-[#263b35]"
                    htmlFor={field.name}
                  >
                    Occupation
                  </FieldLabel>
                  <Input
                    id={field.name}
                    name={field.name}
                    placeholder="e.g. Student, Software engineer"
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

        <div className="grid gap-4 sm:grid-cols-2">
          <form.Field name="university">
            {(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel
                    className="text-[13px] font-semibold text-[#263b35]"
                    htmlFor={field.name}
                  >
                    University
                  </FieldLabel>
                  <Input
                    id={field.name}
                    name={field.name}
                    placeholder="e.g. University of Dhaka"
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

          <form.Field name="preferredCity">
            {(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel
                    className="text-[13px] font-semibold text-[#263b35]"
                    htmlFor={field.name}
                  >
                    Preferred city
                  </FieldLabel>
                  <Input
                    id={field.name}
                    name={field.name}
                    placeholder="e.g. Dhaka"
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

        <div className="grid gap-4 sm:grid-cols-2">
          <form.Field name="hasPets">
            {(field) => (
              <Field>
                <FieldLabel
                  className="text-[13px] font-semibold text-[#263b35]"
                  htmlFor={field.name}
                >
                  Has pets
                </FieldLabel>
                <select
                  id={field.name}
                  name={field.name}
                  value={field.state.value}
                  onChange={(event) => field.handleChange(event.target.value)}
                  onBlur={field.handleBlur}
                  className={selectClassName}
                >
                  {BOOLEAN_SELECT_OPTIONS.map((option) => (
                    <option key={option.value || "unset"} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </Field>
            )}
          </form.Field>

          <form.Field name="isSmoker">
            {(field) => (
              <Field>
                <FieldLabel
                  className="text-[13px] font-semibold text-[#263b35]"
                  htmlFor={field.name}
                >
                  Smoker
                </FieldLabel>
                <select
                  id={field.name}
                  name={field.name}
                  value={field.state.value}
                  onChange={(event) => field.handleChange(event.target.value)}
                  onBlur={field.handleBlur}
                  className={selectClassName}
                >
                  {BOOLEAN_SELECT_OPTIONS.map((option) => (
                    <option key={option.value || "unset"} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </Field>
            )}
          </form.Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <form.Field name="preferredPropertyType">
            {(field) => (
              <Field>
                <FieldLabel
                  className="text-[13px] font-semibold text-[#263b35]"
                  htmlFor={field.name}
                >
                  Preferred property type
                </FieldLabel>
                <select
                  id={field.name}
                  name={field.name}
                  value={field.state.value}
                  onChange={(event) => field.handleChange(event.target.value)}
                  onBlur={field.handleBlur}
                  className={selectClassName}
                >
                  <option value="">No preference</option>
                  {Object.values(PropertyType).map((value) => (
                    <option key={value} value={value}>
                      {PROPERTY_TYPE_LABELS[value]}
                    </option>
                  ))}
                </select>
              </Field>
            )}
          </form.Field>

          <form.Field name="moveInDate">
            {(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel
                    className="text-[13px] font-semibold text-[#263b35]"
                    htmlFor={field.name}
                  >
                    Preferred move-in date
                  </FieldLabel>
                  <Input
                    id={field.name}
                    name={field.name}
                    type="date"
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

        <div className="grid gap-4 sm:grid-cols-2">
          <form.Field name="budgetMin">
            {(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel
                    className="text-[13px] font-semibold text-[#263b35]"
                    htmlFor={field.name}
                  >
                    Budget min
                  </FieldLabel>
                  <Input
                    id={field.name}
                    name={field.name}
                    type="number"
                    min={0}
                    step="any"
                    placeholder="e.g. 500 (your currency)"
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

          <form.Field name="budgetMax">
            {(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel
                    className="text-[13px] font-semibold text-[#263b35]"
                    htmlFor={field.name}
                  >
                    Budget max
                  </FieldLabel>
                  <Input
                    id={field.name}
                    name={field.name}
                    type="number"
                    min={0}
                    step="any"
                    placeholder="e.g. 900 (your currency)"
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

        <form.Field name="languages">
          {(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid;
            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel
                  className="text-[13px] font-semibold text-[#263b35]"
                  htmlFor={field.name}
                >
                  Languages{" "}
                  <span className="font-normal">
                    (comma-separated, up to 20)
                  </span>
                </FieldLabel>
                <Input
                  id={field.name}
                  name={field.name}
                  placeholder="e.g. Bangla, English, Hindi"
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
              <Save aria-hidden="true" className="size-4" />
              Save profile
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
