import { OwnerApplicationStatus } from "@/types";
import { cn } from "@/lib/utils";

const STATUS_STYLES: Record<OwnerApplicationStatus, string> = {
  [OwnerApplicationStatus.PENDING]:
    "border-amber-200 bg-amber-50 text-amber-700",
  [OwnerApplicationStatus.APPROVED]:
    "border-emerald-200 bg-emerald-50 text-emerald-700",
  [OwnerApplicationStatus.REJECTED]: "border-red-200 bg-red-50 text-red-700",
  [OwnerApplicationStatus.WITHDRAWN]:
    "border-stone-200 bg-stone-50 text-stone-500",
};

export function OwnerApplicationStatusBadge({
  status,
}: {
  status: OwnerApplicationStatus;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize",
        STATUS_STYLES[status],
      )}
    >
      {status.toLowerCase()}
    </span>
  );
}
