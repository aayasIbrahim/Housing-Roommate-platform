import { z } from "zod";

import { Gender } from "@/types/profile.types";
import { PropertyType } from "@/types/property.types";

// Mirrors the backend's userProfile.validation.ts (mounted at /profiles) and
// the account part of user.validation.ts (PATCH /users/me). The API schemas
// keep the backend's shapes; the form schemas below keep every input a
// string (like bookingFormSchema) and are converted to payloads on submit —
// empty text/select fields become explicit `null`, which the backend reads
// as "clear this field" (omitted fields would stay untouched).

/**
 * PUT /profiles/me payload. Every field is optional and nullable: omitted
 * stays untouched, explicit null clears. `moveInDate` is an ISO string here
 * (the backend coerces it to a Date).
 */
export const upsertProfileSchema = z
  .object({
    bio: z.string().trim().max(2000).nullable().optional(),
    gender: z.enum(Gender).nullable().optional(),
    occupation: z.string().trim().max(120).nullable().optional(),
    university: z.string().trim().max(180).nullable().optional(),
    hasPets: z.boolean().nullable().optional(),
    isSmoker: z.boolean().nullable().optional(),
    preferredPropertyType: z.enum(PropertyType).nullable().optional(),
    preferredCity: z.string().trim().max(100).nullable().optional(),
    budgetMin: z
      .number()
      .nonnegative("Budget minimum cannot be negative")
      .max(9999999999.99, "Budget minimum is too large")
      .nullable()
      .optional(),
    budgetMax: z
      .number()
      .nonnegative("Budget maximum cannot be negative")
      .max(9999999999.99, "Budget maximum is too large")
      .nullable()
      .optional(),
    moveInDate: z.string().nullable().optional(),
    languages: z
      .array(z.string().trim().min(1).max(50))
      .max(20, "At most 20 languages can be listed")
      .optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Provide at least one field to update",
  })
  .refine(
    (data) =>
      data.budgetMin == null ||
      data.budgetMax == null ||
      data.budgetMin <= data.budgetMax,
    {
      message: "Budget minimum cannot be greater than budget maximum",
      path: ["budgetMax"],
    },
  );

export type UpsertProfilePayload = z.infer<typeof upsertProfileSchema>;

const optionalBudgetSchema = (label: string) =>
  z
    .string()
    .trim()
    .refine(
      (value) =>
        value === "" || (Number.isFinite(Number(value)) && Number(value) >= 0),
      { message: `${label} must be a number (0 or more)` },
    )
    .refine((value) => value === "" || Number(value) <= 9999999999.99, {
      message: `${label} is too large`,
    });

/**
 * Own-profile form values — every input stays a string until submit.
 * Selects use "" for "not set"; booleans are "true"/"false"/""; languages is
 * one comma-separated text field.
 */
export const profileFormSchema = z
  .object({
    bio: z.string().trim().max(2000),
    gender: z.string().trim(),
    occupation: z.string().trim().max(120),
    university: z.string().trim().max(180),
    hasPets: z.string().trim(),
    isSmoker: z.string().trim(),
    preferredPropertyType: z.string().trim(),
    preferredCity: z.string().trim().max(100),
    budgetMin: optionalBudgetSchema("Budget minimum"),
    budgetMax: optionalBudgetSchema("Budget maximum"),
    moveInDate: z
      .string()
      .trim()
      .refine(
        (value) => value === "" || !Number.isNaN(new Date(value).getTime()),
        { message: "Move-in date must be a valid date" },
      ),
    languages: z
      .string()
      .trim()
      .refine(
        (value) =>
          value
            .split(",")
            .map((part) => part.trim())
            .filter(Boolean).length <= 20,
        { message: "At most 20 languages can be listed" },
      )
      .refine(
        (value) =>
          value
            .split(",")
            .map((part) => part.trim())
            .filter(Boolean)
            .every((part) => part.length <= 50),
        { message: "Each language must be at most 50 characters" },
      ),
  })
  .refine(
    (data) =>
      data.budgetMin === "" ||
      data.budgetMax === "" ||
      Number(data.budgetMin) <= Number(data.budgetMax),
    {
      message: "Budget minimum cannot be greater than budget maximum",
      path: ["budgetMax"],
    },
  );

export type ProfileFormValues = z.infer<typeof profileFormSchema>;

/** PATCH /users/me payload (account name/phone fields on the User row). */
export const updateMeSchema = z
  .object({
    firstName: z
      .string()
      .trim()
      .min(1, "First name is required")
      .max(100)
      .optional(),
    middleName: z.string().trim().max(100).nullable().optional(),
    lastName: z
      .string()
      .trim()
      .min(1, "Last name cannot be empty")
      .max(100)
      .nullable()
      .optional(),
    phone: z.string().trim().max(32).nullable().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Provide at least one field to update",
  });

export type UpdateMePayload = z.infer<typeof updateMeSchema>;

/** Account-info form values: plain strings (empty middle/last/phone clears). */
export const updateMeFormSchema = z.object({
  firstName: z.string().trim().min(1, "First name is required").max(100),
  middleName: z.string().trim().max(100),
  lastName: z.string().trim().max(100),
  phone: z.string().trim().max(32),
});

export type UpdateMeFormValues = z.infer<typeof updateMeFormSchema>;
