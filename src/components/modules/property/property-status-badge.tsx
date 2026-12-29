import { ListingStatus } from "@/types/admin.types";
import { cn } from "@/lib/utils";

import { LISTING_STATUS_LABELS } from "./property.shared";

const STATUS_STYLES: Record<ListingStatus, string> = {
  [ListingStatus.DRAFT]: "border-stone-200 bg-stone-50 text-stone-600",
  [ListingStatus.PENDING_REVIEW]: "border-amber-200 bg-amber-50 text-amber-700",
  [ListingStatus.PUBLISHED]:
    "border-emerald-200 bg-emerald-50 text-emerald-700",
  [ListingStatus.REJECTED]: "border-red-200 bg-red-50 text-red-700",
  [ListingStatus.PAUSED]: "border-sky-200 bg-sky-50 text-sky-700",
  [ListingStatus.RENTED]: "border-violet-200 bg-violet-50 text-violet-700",
  [ListingStatus.ARCHIVED]: "border-stone-200 bg-stone-100 text-stone-500",
};

export function PropertyStatusBadge({ status }: { status: ListingStatus }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        STATUS_STYLES[status],
      )}
    >
      {LISTING_STATUS_LABELS[status]}
    </span>
  );
}
