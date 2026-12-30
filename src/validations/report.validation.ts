import { z } from "zod";

import { ReportStatus } from "@/types/admin.types";

// Mirrors the backend's report.validation.ts. The API schemas keep the
// backend's shapes; the form schemas below keep every input a string
// (like bookingFormSchema) and are converted to payloads on submit.

/**
 * POST /reports payload. At least one target (reportedUserId / propertyId /
 * bookingId) is required — the backend enforces the same rule, plus
 * per-target existence/permission checks in its service.
 */
export const createReportSchema = z
  .object({
    reason: z
      .string({ error: "Reason is required" })
      .trim()
      .min(1, "Reason is required")
      .max(100),
    details: z.string().trim().max(2000).optional(),
    reportedUserId: z
      .uuid({ error: "A valid reportedUserId is required" })
      .optional(),
    propertyId: z.uuid({ error: "A valid propertyId is required" }).optional(),
    bookingId: z.uuid({ error: "A valid bookingId is required" }).optional(),
  })
  .refine((data) => data.reportedUserId || data.propertyId || data.bookingId, {
    message:
      "Provide at least one of reportedUserId, propertyId, bookingId to report",
  });

export type CreateReportPayload = z.infer<typeof createReportSchema>;

/**
 * Report dialog form values: the reason is picked from presets (the preset
 * text IS the backend `reason`), or typed freehand when "Other" is chosen.
 * Targets are fixed by the caller (the button that opened the dialog), so
 * they are not form fields.
 */
export const reportFormSchema = z
  .object({
    reasonPreset: z.string().trim().min(1, "Pick a reason"),
    customReason: z.string().trim().max(100),
    details: z.string().trim().max(2000),
  })
  .superRefine((data, ctx) => {
    if (data.reasonPreset === "Other" && !data.customReason.trim()) {
      ctx.addIssue({
        code: "custom",
        message: "Describe the reason (up to 100 characters)",
        path: ["customReason"],
      });
    }
  });

export type ReportFormValues = z.infer<typeof reportFormSchema>;

/** PATCH /reports/:id/assign payload (ADMIN only). */
export const assignReportSchema = z.object({
  assigneeId: z.uuid({ error: "A valid assigneeId is required" }),
});

export type AssignReportPayload = z.infer<typeof assignReportSchema>;

/** Assign dialog form variant: the select always holds a string. */
export const assignReportFormSchema = z.object({
  assigneeId: z
    .string({ error: "Pick an admin to assign" })
    .trim()
    .min(1, "Pick an admin to assign"),
});

/**
 * PATCH /reports/:id/status payload (ADMIN only). Mirrors the backend,
 * including "resolution is required when resolving".
 */
export const updateReportStatusSchema = z
  .object({
    status: z.enum(
      [
        ReportStatus.UNDER_REVIEW,
        ReportStatus.RESOLVED,
        ReportStatus.DISMISSED,
      ],
      {
        error: "Status must be UNDER_REVIEW, RESOLVED, or DISMISSED",
      },
    ),
    resolution: z.string().trim().max(2000).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.status === ReportStatus.RESOLVED && !data.resolution?.trim()) {
      ctx.addIssue({
        code: "custom",
        message: "Resolution is required when resolving a report",
        path: ["resolution"],
      });
    }
  });

export type UpdateReportStatusPayload = z.infer<
  typeof updateReportStatusSchema
>;

/** Status dialog form variant: resolution stays a plain string. */
export const updateReportStatusFormSchema = z
  .object({
    status: z.enum(
      [
        ReportStatus.UNDER_REVIEW,
        ReportStatus.RESOLVED,
        ReportStatus.DISMISSED,
      ],
      {
        error: "Status must be UNDER_REVIEW, RESOLVED, or DISMISSED",
      },
    ),
    resolution: z.string().trim().max(2000),
  })
  .superRefine((data, ctx) => {
    if (data.status === ReportStatus.RESOLVED && !data.resolution.trim()) {
      ctx.addIssue({
        code: "custom",
        message: "Resolution is required when resolving a report",
        path: ["resolution"],
      });
    }
  });

export type UpdateReportStatusFormValues = z.infer<
  typeof updateReportStatusFormSchema
>;
