"use client";

import { statusLabel } from "@/components/admin/admin.shared";
import { cn } from "@/lib/utils";

const STATUS_STYLES: Record<string, string> = {
  ACTIVE: "border-emerald-200 bg-emerald-50 text-emerald-700",
  SUCCEEDED: "border-emerald-200 bg-emerald-50 text-emerald-700",
  PUBLISHED: "border-emerald-200 bg-emerald-50 text-emerald-700",
  APPROVED: "border-emerald-200 bg-emerald-50 text-emerald-700",
  COMPLETED: "border-emerald-200 bg-emerald-50 text-emerald-700",
  RESOLVED: "border-emerald-200 bg-emerald-50 text-emerald-700",
  PENDING: "border-amber-200 bg-amber-50 text-amber-700",
  PENDING_REVIEW: "border-amber-200 bg-amber-50 text-amber-700",
  PROCESSING: "border-sky-200 bg-sky-50 text-sky-700",
  UNDER_REVIEW: "border-sky-200 bg-sky-50 text-sky-700",
  OPEN: "border-red-200 bg-red-50 text-red-700",
  REJECTED: "border-red-200 bg-red-50 text-red-700",
  FAILED: "border-red-200 bg-red-50 text-red-700",
  BLOCKED: "border-red-200 bg-red-50 text-red-700",
  PARTIALLY_REFUNDED: "border-violet-200 bg-violet-50 text-violet-700",
  REFUNDED: "border-violet-200 bg-violet-50 text-violet-700",
  SEEKER: "border-[#bcd8cc] bg-[#e6f2ed] text-[#176b5b]",
  OWNER: "border-sky-200 bg-sky-50 text-sky-700",
  ADMIN: "border-amber-200 bg-amber-50 text-amber-800",
};

const FALLBACK_STYLE = "border-stone-200 bg-stone-50 text-stone-600";

/** Status pill shared by every admin analytics list (users, payments, …). */
export function AdminStatusBadge({ status }: { status: string }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        STATUS_STYLES[status] ?? FALLBACK_STYLE,
      )}
    >
      {statusLabel(status)}
    </span>
  );
}
