import { z } from "zod";

import { PaymentPurpose } from "@/types/admin.types";

// Mirrors the backend's payment.validation.ts (mounted at
// /api/v1/payments). For booking payments the owner, amount and currency
// are derived server-side from the booking snapshot — the client only
// sends the purpose (+ bookingId). A standalone PLATFORM_FEE payment
// (no booking) must additionally say who gets paid, how much, and in
// which currency.

const MAX_AMOUNT = 9999999999.99;

/** POST /payments/checkout payload (creates the Stripe checkout session). */
export const createPaymentSchema = z
  .object({
    purpose: z.enum(PaymentPurpose, {
      error: "A valid payment purpose is required",
    }),
    bookingId: z.uuid({ error: "A valid bookingId is required" }).optional(),
    ownerId: z.uuid({ error: "A valid ownerId is required" }).optional(),
    amount: z
      .number({ error: "Amount must be a number" })
      .positive("Amount must be greater than 0")
      .max(MAX_AMOUNT, "Amount is too large")
      .optional(),
    currency: z
      .string()
      .trim()
      .regex(/^[A-Za-z]{3}$/, "Currency must be a 3-letter code")
      .transform((value) => value.toUpperCase())
      .optional(),
    idempotencyKey: z.string().trim().min(1).max(255).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.purpose !== PaymentPurpose.PLATFORM_FEE && !data.bookingId) {
      ctx.addIssue({
        code: "custom",
        message: "bookingId is required for this payment purpose",
        path: ["bookingId"],
      });
    }

    // A standalone platform fee is not tied to a booking, so the client
    // has to say who gets paid, how much, and in which currency.
    if (data.purpose === PaymentPurpose.PLATFORM_FEE && !data.bookingId) {
      if (!data.ownerId) {
        ctx.addIssue({
          code: "custom",
          message: "ownerId is required for a standalone platform fee payment",
          path: ["ownerId"],
        });
      }
      if (data.amount === undefined) {
        ctx.addIssue({
          code: "custom",
          message: "amount is required for a standalone platform fee payment",
          path: ["amount"],
        });
      }
      if (!data.currency) {
        ctx.addIssue({
          code: "custom",
          message: "currency is required for a standalone platform fee payment",
          path: ["currency"],
        });
      }
    }
  });

export type CreatePaymentPayload = z.infer<typeof createPaymentSchema>;

/** POST /payments/:id/refund payload (owner or ADMIN; omit amount = full refundable). */
export const createRefundSchema = z.object({
  amount: z
    .number({ error: "Amount must be a number" })
    .positive("Amount must be greater than 0")
    .max(MAX_AMOUNT, "Amount is too large")
    .optional(),
  reason: z.string().trim().max(2000).optional(),
});

export type CreateRefundPayload = z.infer<typeof createRefundSchema>;

// --- Form variants (plain-string inputs, converted on submit) ---

/** Pay-dialog form: only the purpose is chosen; the amount is server-derived. */
export const checkoutFormSchema = z.object({
  purpose: z.enum(PaymentPurpose, {
    error: "A valid payment purpose is required",
  }),
});

export type CheckoutFormValues = z.infer<typeof checkoutFormSchema>;

/** Refund dialog form variant: amount/reason stay strings ("" = unset). */
export function makeRefundFormSchema(refundableAmount: number) {
  return z.object({
    amount: z
      .string()
      .trim()
      .refine(
        (value) =>
          value === "" ||
          (/^\d+(\.\d{1,2})?$/.test(value) && Number(value) > 0),
        { message: "Amount must be greater than 0" },
      )
      .refine((value) => value === "" || Number(value) <= refundableAmount, {
        message: `Amount cannot exceed the refundable amount`,
      }),
    reason: z.string().trim().max(2000),
  });
}

export const refundFormSchema = makeRefundFormSchema(Number.POSITIVE_INFINITY);

export type RefundFormValues = z.infer<typeof refundFormSchema>;
