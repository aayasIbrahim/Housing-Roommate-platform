import { z } from "zod";

import { ListingStatus } from "@/types/admin.types";
import {
  FurnishingStatus,
  PropertyType,
  RentalPeriod,
} from "@/types/property.types";

// Mirrors the backend's property.validation.ts. The API schemas keep the
// backend's numeric/enum shapes; the form schema below keeps every input a
// string (like applyOwnerApplicationFormSchema) and is converted to a
// payload on submit.

const uppercaseCode = (length: number, label: string) =>
  z
    .string({ error: `${label} is required` })
    .trim()
    .length(length, `${label} must be ${length} characters`)
    .transform((value) => value.toUpperCase());

const titleSchema = z
  .string({ error: "Title is required" })
  .trim()
  .min(1, "Title is required")
  .max(180);
const descriptionSchema = z
  .string({ error: "Description is required" })
  .trim()
  .min(1, "Description is required")
  .max(5000);
const propertyTypeSchema = z.enum(PropertyType, {
  error: `Property type must be one of: ${Object.values(PropertyType).join(", ")}`,
});
const furnishingSchema = z.enum(FurnishingStatus).optional();
const addressLineSchema = z
  .string({ error: "Address line is required" })
  .trim()
  .min(1, "Address line is required")
  .max(255);
const citySchema = z
  .string({ error: "City is required" })
  .trim()
  .min(1, "City is required")
  .max(100);
const regionSchema = z.string().trim().max(100).optional();
const postalCodeSchema = z.string().trim().max(32).optional();
const countryCodeSchema = uppercaseCode(2, "Country code").refine(
  (value) => /^[A-Z]{2}$/.test(value),
  "Country code must be a 2-letter code (e.g. BD, US)",
);
const latitudeSchema = z.number().min(-90).max(90).optional();
const longitudeSchema = z.number().min(-180).max(180).optional();
const bedroomsSchema = z.number().int().min(0).max(50);
const bathroomsSchema = z.number().min(0).max(99.9);
const maxOccupantsSchema = z.number().int().min(1).max(100);
const rentAmountSchema = z
  .number({ error: "Rent amount is required" })
  .positive("Rent amount must be greater than 0")
  .max(9999999999.99);
const currencySchema = uppercaseCode(3, "Currency").refine(
  (value) => /^[A-Z]{3}$/.test(value),
  "Currency must be a 3-letter code (e.g. USD, BDT)",
);
const rentalPeriodSchema = z.enum(RentalPeriod);
const securityDepositSchema = z.number().min(0).max(9999999999.99).optional();
const minimumStaySchema = z.number().int().min(1).max(3650).optional();
const availableFromSchema = z.string().optional();
const houseRulesSchema = z.string().trim().max(2000).optional();
const amenitiesSchema = z.array(z.string().trim().min(1).max(50)).max(50);

export const createPropertySchema = z.object({
  title: titleSchema,
  description: descriptionSchema,
  propertyType: propertyTypeSchema,
  furnishing: furnishingSchema,
  addressLine: addressLineSchema,
  city: citySchema,
  region: regionSchema,
  postalCode: postalCodeSchema,
  countryCode: countryCodeSchema,
  latitude: latitudeSchema,
  longitude: longitudeSchema,
  bedrooms: bedroomsSchema.default(1),
  bathrooms: bathroomsSchema.default(1),
  maxOccupants: maxOccupantsSchema.default(1),
  rentAmount: rentAmountSchema,
  currency: currencySchema.default("USD"),
  rentalPeriod: rentalPeriodSchema.default(RentalPeriod.MONTHLY),
  securityDeposit: securityDepositSchema,
  minimumStay: minimumStaySchema,
  availableFrom: availableFromSchema,
  houseRules: houseRulesSchema,
  amenities: amenitiesSchema.default([]),
});

// Every field optional, empty body not allowed (mirrors the backend; built
// field-by-field so Zod defaults cannot silently reset omitted fields).
export const updatePropertySchema = z
  .object({
    title: titleSchema.optional(),
    description: descriptionSchema.optional(),
    propertyType: propertyTypeSchema.optional(),
    furnishing: furnishingSchema,
    addressLine: addressLineSchema.optional(),
    city: citySchema.optional(),
    region: regionSchema,
    postalCode: postalCodeSchema,
    countryCode: countryCodeSchema.optional(),
    latitude: latitudeSchema,
    longitude: longitudeSchema,
    bedrooms: bedroomsSchema.optional(),
    bathrooms: bathroomsSchema.optional(),
    maxOccupants: maxOccupantsSchema.optional(),
    rentAmount: rentAmountSchema.optional(),
    currency: currencySchema.optional(),
    rentalPeriod: rentalPeriodSchema.optional(),
    securityDeposit: securityDepositSchema,
    minimumStay: minimumStaySchema,
    availableFrom: availableFromSchema,
    houseRules: houseRulesSchema,
    amenities: amenitiesSchema.optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Provide at least one field to update",
  });

export const reviewPropertySchema = z
  .object({
    status: z.enum([ListingStatus.PUBLISHED, ListingStatus.REJECTED], {
      error: "Status must be PUBLISHED or REJECTED",
    }),
    rejectionReason: z
      .string()
      .trim()
      .max(2000)
      .transform((value) => (value === "" ? undefined : value))
      .optional(),
  })
  .refine(
    (data) =>
      data.status !== ListingStatus.REJECTED || Boolean(data.rejectionReason),
    {
      message: "Rejection reason is required when rejecting a property",
      path: ["rejectionReason"],
    },
  );

export const updatePropertyImageSchema = z
  .object({
    altText: z.string().trim().max(255).optional(),
    isPrimary: z.boolean().optional(),
    sortOrder: z.number().int().min(0).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Provide at least one field to update",
  });

/**
 * Form variant: every input is a string (empty = unset for optional ones),
 * converted to a CreatePropertyPayload on submit. Numeric fields stay
 * strings so partially typed values don't fight the input; the submit
 * handler parses them (see property-form.tsx).
 */
const optionalNumberInput = (schema: z.ZodNumber) =>
  z
    .string()
    .trim()
    .transform((value) => (value === "" ? "" : Number(value)))
    .pipe(z.union([z.literal(""), schema]));

export const propertyFormSchema = z.object({
  title: titleSchema,
  description: descriptionSchema,
  propertyType: propertyTypeSchema,
  furnishing: z.union([z.literal(""), z.enum(FurnishingStatus)]),
  addressLine: addressLineSchema,
  city: citySchema,
  region: z.string().trim().max(100),
  postalCode: z.string().trim().max(32),
  countryCode: countryCodeSchema,
  latitude: optionalNumberInput(z.number().min(-90).max(90)),
  longitude: optionalNumberInput(z.number().min(-180).max(180)),
  bedrooms: optionalNumberInput(z.number().int().min(0).max(50)),
  bathrooms: optionalNumberInput(z.number().min(0).max(99.9)),
  maxOccupants: optionalNumberInput(z.number().int().min(1).max(100)),
  rentAmount: z
    .string({ error: "Rent amount is required" })
    .trim()
    .min(1, "Rent amount is required")
    .transform((value) => Number(value))
    .pipe(
      z
        .number()
        .positive("Rent amount must be greater than 0")
        .max(9999999999.99),
    )
    .transform((value) => String(value)),
  currency: currencySchema,
  rentalPeriod: rentalPeriodSchema,
  securityDeposit: optionalNumberInput(z.number().min(0).max(9999999999.99)),
  minimumStay: optionalNumberInput(z.number().int().min(1).max(3650)),
  availableFrom: z.string().trim(),
  houseRules: z.string().trim().max(2000),
  amenities: z.string().trim().max(5000),
});

// Payload types inferred from the schemas above. These are the exact shapes
// sent to the API in src/api/property.api.ts.
export type CreatePropertyPayload = z.infer<typeof createPropertySchema>;
export type UpdatePropertyPayload = z.infer<typeof updatePropertySchema>;
export type ReviewPropertyPayload = z.infer<typeof reviewPropertySchema>;
export type UpdatePropertyImagePayload = z.infer<
  typeof updatePropertyImageSchema
>;
export type PropertyFormValues = z.infer<typeof propertyFormSchema>;
