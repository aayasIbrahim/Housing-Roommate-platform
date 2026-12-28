"use client";

import {
  ArrowRight,
  Building2,
  CalendarCheck,
  CheckCircle2,
  CreditCard,
  FileCheck2,
  Flag,
  Star,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";

import { formatCount } from "@/components/admin/admin.shared";
import { cn } from "@/lib/utils";
import type { AdminNeedsAttention as NeedsAttentionData } from "@/types";

interface AttentionItem {
  label: string;
  count: number;
  href: string;
  icon: LucideIcon;
}

/**
 * The backend's needs-attention queue: six pending counts, each linking to
 * the admin list where the work happens. Zero-count rows stay visible in a
 * muted "all clear" style so nothing silently disappears.
 */
export function AdminNeedsAttention({
  needsAttention,
}: {
  needsAttention: NeedsAttentionData;
}) {
  const items: AttentionItem[] = [
    {
      label: "Owner applications pending",
      count: needsAttention.pendingOwnerApplications,
      href: "/admin/owner-applications",
      icon: FileCheck2,
    },
    {
      label: "Properties pending review",
      count: needsAttention.pendingPropertyReviews,
      href: "/admin/properties",
      icon: Building2,
    },
    {
      label: "Reviews pending moderation",
      count: needsAttention.pendingReviews,
      href: "/admin/reviews",
      icon: Star,
    },
    {
      label: "Open reports",
      count: needsAttention.openReports,
      href: "/admin/reports",
      icon: Flag,
    },
    {
      label: "Bookings pending",
      count: needsAttention.pendingBookings,
      href: "/admin/bookings",
      icon: CalendarCheck,
    },
    {
      label: "Refunds pending",
      count: needsAttention.pendingRefunds,
      href: "/admin/payments",
      icon: CreditCard,
    },
  ];

  const totalPending = items.reduce((sum, item) => sum + item.count, 0);

  return (
    <section className="rounded-2xl border border-[#dce5df] bg-white p-6 shadow-sm shadow-[#153b2f]/5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-base font-semibold text-[#172a25]">
          {totalPending > 0 ? (
            <TriangleAlert
              className="size-5 text-amber-500"
              aria-hidden="true"
            />
          ) : (
            <CheckCircle2
              className="size-5 text-emerald-500"
              aria-hidden="true"
            />
          )}
          Needs attention
        </h2>
        <p className="text-sm text-muted-foreground">
          {totalPending > 0
            ? `${formatCount(totalPending)} item${totalPending === 1 ? "" : "s"} waiting across NestMate`
            : "All queues are clear"}
        </p>
      </div>

      <ul className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => {
          const Icon = item.icon;
          const active = item.count > 0;
          return (
            <li key={item.label}>
              <Link
                href={item.href}
                className={cn(
                  "group flex items-center gap-3 rounded-xl border px-4 py-3 transition-all hover:-translate-y-0.5 hover:shadow-md",
                  active
                    ? "border-amber-200 bg-amber-50/60 hover:border-amber-300 hover:shadow-amber-100"
                    : "border-[#eef3f0] bg-white hover:border-[#9fc5b2] hover:shadow-[#153b2f]/5",
                )}
              >
                <span
                  className={cn(
                    "flex size-9 shrink-0 items-center justify-center rounded-lg transition-colors",
                    active
                      ? "bg-amber-100 text-amber-700 group-hover:bg-[#176b5b] group-hover:text-white"
                      : "bg-[#e6f2ed] text-[#176b5b] group-hover:bg-[#176b5b] group-hover:text-white",
                  )}
                >
                  <Icon className="size-4.5" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-[#263b35]">
                    {item.label}
                  </span>
                  <span className="block text-xs text-muted-foreground">
                    {active ? "Review now" : "Nothing waiting"}
                  </span>
                </span>
                <span
                  className={cn(
                    "shrink-0 rounded-full px-2.5 py-1 text-sm font-bold tabular-nums",
                    active
                      ? "bg-amber-500 text-white"
                      : "bg-[#eef3f0] text-[#7c8c85]",
                  )}
                >
                  {formatCount(item.count)}
                </span>
                <ArrowRight
                  className="size-4 shrink-0 text-[#9fc5b2] transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
