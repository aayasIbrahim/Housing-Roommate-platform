import { z } from "zod";

import { BookingStatus } from "@/types/admin.types";

// Mirrors the backend's booking.validation.ts. The API schemas keep the
// backend's shapes; the form schema below keeps every input a string
// (like propertyFormSchema) and is converted to a payload on submit.

const startOfToday = () => {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  return date;
};

const dateStringSchema = (label: string) =>
  z
    .string({ error: `${label} is required` })
    .trim()
    .min(1, `${label} is required`)
    .refine((value) => !Number.isNaN(new Date(value).getTime()), {
      message: `${label} must be a valid date`,
    });

const moveInDateSchema = dateStringSchema("Move-in date").refine(
  (value) => new Date(value) >= startOfToday(),
  { message: "Move-in date cannot be in the past" },
);

const occupantsSchema = z
  .string({ error: "Occupants is required" })
  .trim()
  .min(1, "Occupants is required")
  .refine((value) => /^\d+$/.test(value), {
    message: "Occupants must be a whole number",
  })
  .refine((value) => Number(value) >= 1 && Number(value) <= 100, {
    message: "Occupants must be between 1 and 100",
  });

/** Booking form values — every input stays a string until submit.
 * Optional inputs are plain strings here ("" = unset, like
 * propertyFormSchema) so the schema input matches the form state. */
export const bookingFormSchema = z
  .object({
    moveInDate: moveInDateSchema,
    moveOutDate: z
      .string()
      .trim()
      .refine(
        (value) => value === "" || !Number.isNaN(new Date(value).getTime()),
        { message: "Move-out date must be a valid date" },
      ),
    occupants: occupantsSchema,
    message: z.string().trim().max(2000),
  })
  .refine(
    (data) =>
      !data.moveOutDate ||
      new Date(data.moveOutDate) > new Date(data.moveInDate),
    {
      message: "Move-out date must be after move-in date",
      path: ["moveOutDate"],
    },
  );

export type BookingFormValues = z.infer<typeof bookingFormSchema>;

/** POST /bookings payload (dates are ISO strings; the backend coerces them). */
export const createBookingSchema = z.object({
  propertyId: z.uuid({ error: "A valid propertyId is required" }),
  moveInDate: z.string({ error: "Move-in date is required" }).min(1),
  moveOutDate: z.string().optional(),
  occupants: z.number().int().min(1).max(100).default(1),
  message: z.string().trim().max(2000).optional(),
});

export type CreateBookingPayload = z.infer<typeof createBookingSchema>;

/** PATCH /bookings/:id/respond payload (owner approves or rejects). */
export const respondBookingSchema = z.object({
  status: z.enum([BookingStatus.APPROVED, BookingStatus.REJECTED], {
    error: "Status must be APPROVED or REJECTED",
  }),
});

export type RespondBookingPayload = z.infer<typeof respondBookingSchema>;

/** POST /bookings/:id/cancel payload (seeker, owner, or ADMIN). */
export const cancelBookingSchema = z.object({
  cancellationReason: z.string().trim().max(2000).optional(),
});

/** Cancel dialog form variant: the reason input is a plain string. */
export const cancelBookingFormSchema = z.object({
  cancellationReason: z.string().trim().max(2000),
});

export type CancelBookingPayload = z.infer<typeof cancelBookingSchema>;
