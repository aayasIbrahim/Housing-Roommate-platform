"use client";

import Link from "next/link";

import {
  formatCount,
  statusBarColor,
  statusLabel,
} from "@/components/admin/admin.shared";
import { cn } from "@/lib/utils";

/**
 * One status/role distribution card: total, a single stacked bar, and a
 * per-key row (label, bar share, count, percentage). Keys are sorted by
 * count descending so the biggest segment is always first.
 */
export function AdminBreakdown({
  title,
  total,
  counts,
  href,
}: {
  title: string;
  total: number;
  counts: Record<string, number>;
  /** Optional "view all" target (the matching admin list page). */
  href?: string;
}) {
  const rows = Object.entries(counts)
    .map(([key, value]) => ({ key, value }))
    .sort((a, b) => b.value - a.value);
  const denominator =
    total > 0 ? total : rows.reduce((sum, row) => sum + row.value, 0);

  return (
    <section className="rounded-2xl border border-[#dce5df] bg-white p-5 shadow-sm shadow-[#153b2f]/5">
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="text-sm font-semibold text-[#172a25]">{title}</h3>
        {href ? (
          <Link
            href={href}
            className="text-xs font-semibold text-[#176b5b] hover:text-[#104c40] hover:underline"
          >
            View all
          </Link>
        ) : null}
      </div>
      <p className="mt-1 text-2xl font-semibold tracking-tight text-[#172a25]">
        {formatCount(total)}
      </p>

      <div
        className="mt-3 flex h-2.5 w-full overflow-hidden rounded-full bg-[#eef3f0]"
        role="img"
        aria-label={`${title}: ${rows.map((row) => `${statusLabel(row.key)} ${formatCount(row.value)}`).join(", ")}`}
      >
        {rows
          .filter((row) => row.value > 0 && denominator > 0)
          .map((row) => (
            <span
              key={row.key}
              title={`${statusLabel(row.key)} — ${formatCount(row.value)}`}
              style={{
                width: `${(row.value / denominator) * 100}%`,
                backgroundColor: statusBarColor(row.key),
              }}
            />
          ))}
      </div>

      <ul className="mt-4 space-y-2">
        {rows.map((row) => {
          const share = denominator > 0 ? (row.value / denominator) * 100 : 0;
          return (
            <li key={row.key} className="flex items-center gap-2.5 text-sm">
              <span
                className="size-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: statusBarColor(row.key) }}
              />
              <span className="min-w-0 flex-1 truncate text-[#263b35]">
                {statusLabel(row.key)}
              </span>
              <span
                className={cn(
                  "hidden h-1.5 w-16 shrink-0 overflow-hidden rounded-full bg-[#eef3f0] sm:block",
                )}
              >
                <span
                  className="block h-full rounded-full"
                  style={{
                    width: `${share}%`,
                    backgroundColor: statusBarColor(row.key),
                  }}
                />
              </span>
              <span className="w-12 shrink-0 text-right font-semibold text-[#172a25]">
                {formatCount(row.value)}
              </span>
              <span className="w-11 shrink-0 text-right text-xs text-muted-foreground">
                {share.toFixed(share >= 10 || share === 0 ? 0 : 1)}%
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
