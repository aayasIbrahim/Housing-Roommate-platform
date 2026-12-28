import type { DecimalValue, RecentPerson } from "@/types";

/** Shared formatting helpers for the admin analytics screen. */

export function formatCount(value: number): string {
  return new Intl.NumberFormat("en-US").format(value);
}

export function formatCompact(value: number): string {
  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

/**
 * Overview money totals have no currency attached on the backend (it sums
 * SUCCEEDED payments), so they are shown as plain amounts; pass a currency
 * code (recent payments/bookings carry one) for a localized symbol.
 */
export function formatMoney(value: DecimalValue, currency?: string): string {
  const amount = typeof value === "string" ? Number(value) : value;
  if (!Number.isFinite(amount)) return "—";
  if (!currency) {
    return new Intl.NumberFormat("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  }
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${currency} ${formatMoney(amount)}`;
  }
}

/** "PENDING_REVIEW" -> "Pending review", "SUCCEEDED" -> "Succeeded". */
export function statusLabel(status: string): string {
  const words = status.toLowerCase().split("_");
  return words
    .map((word, index) => (index === 0 ? capitalize(word) : word))
    .join(" ");
}

export function capitalize(value: string): string {
  return value ? value.charAt(0).toUpperCase() + value.slice(1) : value;
}

export function formatDate(value: string | null | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
}

export function formatDateTime(value: string | null | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
      });
}

/** Short axis label for a YYYY-MM-DD day key: "Jan 5". */
export function formatDayLabel(dayKey: string): string {
  const date = new Date(`${dayKey}T00:00:00Z`);
  return Number.isNaN(date.getTime())
    ? dayKey
    : date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        timeZone: "UTC",
      });
}

export function personName(person: RecentPerson | null | undefined): string {
  if (!person) return "—";
  return [person.firstName, person.lastName].filter(Boolean).join(" ");
}

export function initials(person: RecentPerson): string {
  return `${person.firstName?.[0] ?? ""}${person.lastName?.[0] ?? ""}`
    .toUpperCase()
    .slice(0, 2);
}

/** Hex colors for stacked breakdown bars, keyed by status string. */
const STATUS_BAR_COLORS: Record<string, string> = {
  ACTIVE: "#3d9a77",
  SUCCEEDED: "#3d9a77",
  PUBLISHED: "#3d9a77",
  APPROVED: "#3d9a77",
  COMPLETED: "#3d9a77",
  RESOLVED: "#3d9a77",
  SEEKER: "#176b5b",
  OWNER: "#5b8def",
  ADMIN: "#e0a100",
  PENDING: "#e0a100",
  PENDING_REVIEW: "#e0a100",
  PROCESSING: "#5b8def",
  UNDER_REVIEW: "#5b8def",
  OPEN: "#e05b5b",
  REJECTED: "#e05b5b",
  FAILED: "#e05b5b",
  BLOCKED: "#e05b5b",
  PARTIALLY_REFUNDED: "#b07fe0",
  REFUNDED: "#b07fe0",
  WITHDRAWN: "#9aa8a2",
  CANCELLED: "#9aa8a2",
  EXPIRED: "#9aa8a2",
  ARCHIVED: "#9aa8a2",
  PAUSED: "#9aa8a2",
  DRAFT: "#c8d2cb",
  HIDDEN: "#9aa8a2",
  DISMISSED: "#9aa8a2",
  DELETED: "#9aa8a2",
};

export function statusBarColor(status: string): string {
  return STATUS_BAR_COLORS[status] ?? "#9fc5b2";
}
