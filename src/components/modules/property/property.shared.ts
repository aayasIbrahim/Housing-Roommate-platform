import { ListingStatus } from "@/types/admin.types";
import type { DecimalValue } from "@/types/admin.types";
import {
  FurnishingStatus,
  PropertyType,
  RentalPeriod,
} from "@/types/property.types";

export const PROPERTY_TYPE_LABELS: Record<PropertyType, string> = {
  [PropertyType.APARTMENT]: "Apartment",
  [PropertyType.HOUSE]: "House",
  [PropertyType.ROOM]: "Room",
  [PropertyType.STUDIO]: "Studio",
  [PropertyType.SHARED_ROOM]: "Shared room",
  [PropertyType.OTHER]: "Other",
};

export const FURNISHING_LABELS: Record<FurnishingStatus, string> = {
  [FurnishingStatus.FURNISHED]: "Furnished",
  [FurnishingStatus.SEMI_FURNISHED]: "Semi-furnished",
  [FurnishingStatus.UNFURNISHED]: "Unfurnished",
};

export const RENTAL_PERIOD_LABELS: Record<RentalPeriod, string> = {
  [RentalPeriod.DAILY]: "day",
  [RentalPeriod.WEEKLY]: "week",
  [RentalPeriod.MONTHLY]: "month",
};

export const LISTING_STATUS_LABELS: Record<ListingStatus, string> = {
  [ListingStatus.DRAFT]: "Draft",
  [ListingStatus.PENDING_REVIEW]: "Pending review",
  [ListingStatus.PUBLISHED]: "Published",
  [ListingStatus.REJECTED]: "Rejected",
  [ListingStatus.PAUSED]: "Paused",
  [ListingStatus.RENTED]: "Rented",
  [ListingStatus.ARCHIVED]: "Archived",
};

/** Mirrors the backend service: only these statuses can be edited. */
export const EDITABLE_LISTING_STATUSES: ListingStatus[] = [
  ListingStatus.DRAFT,
  ListingStatus.REJECTED,
  ListingStatus.PAUSED,
];

/** "1200" / "1200.5" / 1200 -> localized amount in the listing's currency. */
export function formatRentAmount(
  amount: DecimalValue,
  currency: string,
): string {
  const value = typeof amount === "string" ? Number(amount) : amount;
  if (!Number.isFinite(value)) return "—";
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(value);
  } catch {
    return `${currency} ${value}`;
  }
}

/** Decimal fields arrive as strings ("1.5"); render them without noise. */
export function formatDecimal(value: DecimalValue | null | undefined): string {
  if (value === null || value === undefined) return "—";
  const amount = typeof value === "string" ? Number(value) : value;
  return Number.isFinite(amount) ? String(amount) : String(value);
}

export function formatPropertyDate(value: string | null | undefined): string {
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
