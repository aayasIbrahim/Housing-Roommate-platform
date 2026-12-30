import { ReportStatus } from "@/types/admin.types";
import type { Report } from "@/types/report.types";

/**
 * Preset reasons offered in the report dialog — the chosen text is sent to
 * the backend as the report `reason` (max 100 chars). "Other" lets the
 * reporter type their own reason.
 */
export const REPORT_REASON_PRESETS = [
  "Fake or misleading listing",
  "Scam or payment fraud",
  "Harassment or abusive behaviour",
  "Inappropriate or offensive content",
  "Spam",
  "Does not match the description",
  "Other",
] as const;

export const REPORT_STATUS_LABELS: Record<ReportStatus, string> = {
  [ReportStatus.OPEN]: "Open",
  [ReportStatus.UNDER_REVIEW]: "Under review",
  [ReportStatus.RESOLVED]: "Resolved",
  [ReportStatus.DISMISSED]: "Dismissed",
};

/** RESOLVED / DISMISSED reports are terminal on the backend. */
export function isReportClosed(status: ReportStatus): boolean {
  return status === ReportStatus.RESOLVED || status === ReportStatus.DISMISSED;
}

export function getPartyName(user: {
  firstName: string;
  lastName: string | null;
}): string {
  return [user.firstName, user.lastName].filter(Boolean).join(" ").trim();
}

/** One-line summary of what a report is about (property wins, mirroring the backend). */
export function getReportTargetLabel(report: Report): string {
  if (report.property) return `“${report.property.title}”`;
  if (report.reportedUser) {
    return getPartyName(report.reportedUser) || report.reportedUser.email;
  }
  if (report.booking) {
    return `Booking for “${report.booking.property.title}”`;
  }
  return "—";
}

/** Short date + time for report timestamps. */
export function formatReportDateTime(value: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
      });
}
