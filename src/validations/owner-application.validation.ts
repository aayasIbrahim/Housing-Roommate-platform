import { z } from "zod";

import {
  OwnerApplicationStatus,
  OwnerDocumentType,
} from "@/types/owner-application.types";

// Mirrors the backend's ownerApplication.validation.ts exactly.
const optionalText = (max: number, message: string) =>
  z
    .string()
    .trim()
    .max(max, message)
    .transform((value) => (value === "" ? undefined : value))
    .optional();

export const applyOwnerApplicationSchema = z.object({
  businessName: optionalText(
    150,
    "Business name must be at most 150 characters",
  ),
  message: optionalText(2000, "Message must be at most 2000 characters"),
});

/** Form variant of applyOwnerApplicationSchema: plain strings (empty = unset), converted on submit. */
export const applyOwnerApplicationFormSchema = z.object({
  businessName: z
    .string()
    .trim()
    .max(150, "Business name must be at most 150 characters"),
  message: z
    .string()
    .trim()
    .max(2000, "Message must be at most 2000 characters"),
});

export const reviewOwnerApplicationSchema = z
  .object({
    status: z.enum(
      [OwnerApplicationStatus.APPROVED, OwnerApplicationStatus.REJECTED],
      { error: "Status must be APPROVED or REJECTED" },
    ),
    rejectionReason: optionalText(
      2000,
      "Rejection reason must be at most 2000 characters",
    ),
  })
  .refine(
    (data) =>
      data.status !== OwnerApplicationStatus.REJECTED ||
      Boolean(data.rejectionReason),
    {
      message: "Rejection reason is required when rejecting an application",
      path: ["rejectionReason"],
    },
  );

export const addOwnerApplicationDocumentsSchema = z.object({
  type: z.enum(OwnerDocumentType).default(OwnerDocumentType.OTHER),
});

// Payload types inferred from the schemas above. These are the exact shapes
// sent to the API in src/api/owner-application.api.ts (re-exported from "@/types").
export type ApplyOwnerApplicationPayload = z.infer<
  typeof applyOwnerApplicationSchema
>;

export type ReviewOwnerApplicationPayload = z.infer<
  typeof reviewOwnerApplicationSchema
>;

export type AddOwnerApplicationDocumentsPayload = z.infer<
  typeof addOwnerApplicationDocumentsSchema
>;
