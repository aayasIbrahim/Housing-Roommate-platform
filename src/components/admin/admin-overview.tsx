"use client";

import {
  Banknote,
  Bell,
  Building2,
  CalendarCheck,
  Heart,
  MessagesSquare,
  RefreshCw,
  TriangleAlert,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { AdminBreakdown } from "@/components/admin/admin-breakdown";
import { AdminNeedsAttention } from "@/components/admin/admin-needs-attention";
import { AdminRecentActivity } from "@/components/admin/admin-recent-activity";
import {
  formatCount,
  formatDateTime,
  formatMoney,
} from "@/components/admin/admin.shared";
import { AdminTrendChart } from "@/components/admin/admin-trend-chart";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAdminDashboardOverview } from "@/hooks";
import { getApiErrorMessage } from "@/lib/api-error";
import { cn } from "@/lib/utils";
import type { AdminDashboardOverview } from "@/types";

const RANGES = [7, 30, 90] as const;
type RangeDays = (typeof RANGES)[number];

/**
 * Admin analytics home (/admin): everything comes from the backend's
 * GET /admin/dashboard/overview in a single response — KPIs, the
 * needs-attention queue, daily trends, status breakdowns and recent
 * activity. The 7/30/90 selector only changes the trend window.
 */
export function AdminOverview() {
  const [days, setDays] = useState<RangeDays>(30);
  const { data, isPending, isError, error, refetch, isFetching } =
    useAdminDashboardOverview({ days });

  const overview = data?.data;

  if (isPending && !overview) return <AdminOverviewSkeleton />;
  if (isError || !overview) {
    return (
      <div className="space-y-6">
        <Header
          days={days}
          onDaysChange={setDays}
          isFetching={isFetching}
          onRefresh={() => void refetch()}
        />
        <section className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
          <TriangleAlert
            className="mx-auto size-8 text-red-500"
            aria-hidden="true"
          />
          <h2 className="mt-3 text-base font-semibold text-red-800">
            Failed to load analytics
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-red-700">
            {getApiErrorMessage(
              error,
              "Failed to load the admin dashboard overview.",
            )}
          </p>
          <Button
            type="button"
            onClick={() => void refetch()}
            className="mt-4 rounded-xl bg-red-600 px-5 text-white hover:bg-red-700"
          >
            <RefreshCw className="size-4" aria-hidden="true" />
            Retry
          </Button>
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Header
        days={days}
        onDaysChange={setDays}
        isFetching={isFetching}
        onRefresh={() => void refetch()}
        generatedAt={overview.generatedAt}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          icon={Banknote}
          label="Total revenue"
          value={formatMoney(overview.payments.revenue)}
          sub={`Platform fees ${formatMoney(overview.payments.platformFees)} · Refunded ${formatMoney(overview.payments.refunds.refundedAmount)}`}
          href="/admin/payments"
        />
        <KpiCard
          icon={UsersRound}
          label="Total users"
          value={formatCount(overview.users.total)}
          sub={`+${formatCount(overview.users.newLast30Days)} in last 30 days · ${formatCount(overview.users.newToday)} today`}
          href="/admin/users"
        />
        <KpiCard
          icon={Building2}
          label="Total properties"
          value={formatCount(overview.properties.total)}
          sub={`+${formatCount(overview.properties.newLast30Days)} in last 30 days`}
          href="/admin/properties"
        />
        <KpiCard
          icon={CalendarCheck}
          label="Total bookings"
          value={formatCount(overview.bookings.total)}
          sub={`+${formatCount(overview.bookings.newLast30Days)} in last 30 days`}
          href="/admin/bookings"
        />
      </div>

      <AdminNeedsAttention needsAttention={overview.needsAttention} />

      <AdminTrendChart trends={overview.trends} />

      <div className="grid gap-4 lg:grid-cols-2">
        <MoneyCard overview={overview} />
        <EngagementCard overview={overview} />
      </div>

      <section>
        <h2 className="mb-3 text-xs font-semibold tracking-widest text-[#7c8c85] uppercase">
          Breakdown by status
        </h2>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <AdminBreakdown
            title="Users by role"
            total={overview.users.total}
            counts={overview.users.byRole}
            href="/admin/users"
          />
          <AdminBreakdown
            title="Users by status"
            total={overview.users.total}
            counts={overview.users.byStatus}
            href="/admin/users"
          />
          <AdminBreakdown
            title="Owner applications"
            total={overview.ownerApplications.total}
            counts={overview.ownerApplications.byStatus}
            href="/admin/owner-applications"
          />
          <AdminBreakdown
            title="Properties"
            total={overview.properties.total}
            counts={overview.properties.byStatus}
            href="/admin/properties"
          />
          <AdminBreakdown
            title="Bookings"
            total={overview.bookings.total}
            counts={overview.bookings.byStatus}
            href="/admin/bookings"
          />
          <AdminBreakdown
            title="Payments"
            total={overview.payments.total}
            counts={overview.payments.byStatus}
            href="/admin/payments"
          />
          <AdminBreakdown
            title="Reviews"
            total={overview.reviews.total}
            counts={overview.reviews.byStatus}
            href="/admin/reviews"
          />
          <AdminBreakdown
            title="Reports"
            total={overview.reports.total}
            counts={overview.reports.byStatus}
            href="/admin/reports"
          />
          <AdminBreakdown
            title="Refunds"
            total={overview.payments.refunds.total}
            counts={overview.payments.refunds.byStatus}
            href="/admin/payments"
          />
        </div>
      </section>

      <AdminRecentActivity recent={overview.recent} />
    </div>
  );
}

function Header({
  days,
  onDaysChange,
  isFetching,
  onRefresh,
  generatedAt,
}: {
  days: RangeDays;
  onDaysChange: (days: RangeDays) => void;
  isFetching: boolean;
  onRefresh: () => void;
  generatedAt?: string;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="inline-flex items-center gap-2 text-sm font-semibold text-[#176b5b]">
          <span className="size-1.5 rounded-full bg-[#3d9a77]" />
          Management
        </p>
        <h1 className="mt-2 text-[28px] font-semibold tracking-tight text-[#172a25] sm:text-[34px]">
          Admin analytics
        </h1>
        <p className="mt-1 max-w-2xl text-[15px] leading-6 text-muted-foreground">
          Platform-wide counts, revenue and moderation queues
          {generatedAt ? ` · updated ${formatDateTime(generatedAt)}` : ""}.
        </p>
      </div>

      <div className="flex items-center gap-2">
        <fieldset className="flex rounded-full border border-[#dce5df] bg-white p-1 shadow-sm shadow-[#153b2f]/5">
          <legend className="sr-only">Trend range in days</legend>
          {RANGES.map((range) => (
            <button
              key={range}
              type="button"
              aria-pressed={days === range}
              disabled={isFetching}
              onClick={() => onDaysChange(range)}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors disabled:opacity-50",
                days === range
                  ? "bg-[#176b5b] text-white shadow-sm"
                  : "text-[#527065] hover:text-[#172a25]",
              )}
            >
              {range}d
            </button>
          ))}
        </fieldset>
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={onRefresh}
          disabled={isFetching}
          aria-label="Refresh analytics"
          className="rounded-full border-[#dce5df] bg-white shadow-sm shadow-[#153b2f]/5"
        >
          <RefreshCw
            className={cn("size-4", isFetching && "animate-spin")}
            aria-hidden="true"
          />
        </Button>
      </div>
    </div>
  );
}

function KpiCard({
  icon: Icon,
  label,
  value,
  sub,
  href,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  sub: string;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="group rounded-2xl border border-[#dce5df] bg-white p-5 shadow-sm shadow-[#153b2f]/5 transition-all hover:-translate-y-0.5 hover:border-[#9fc5b2] hover:shadow-md hover:shadow-[#153b2f]/10"
    >
      <span className="flex size-11 items-center justify-center rounded-xl bg-[#e6f2ed] text-[#176b5b] transition-colors group-hover:bg-[#176b5b] group-hover:text-white">
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <p className="mt-4 text-xs font-semibold tracking-wide text-[#7c8c85] uppercase">
        {label}
      </p>
      <p className="mt-1 truncate text-[26px] leading-8 font-semibold tracking-tight text-[#172a25]">
        {value}
      </p>
      <p className="mt-1 text-xs leading-5 text-muted-foreground">{sub}</p>
    </Link>
  );
}

function MoneyCard({ overview }: { overview: AdminDashboardOverview }) {
  const net =
    overview.payments.revenue - overview.payments.refunds.refundedAmount;
  return (
    <section className="rounded-2xl border border-[#dce5df] bg-white p-6 shadow-sm shadow-[#153b2f]/5">
      <h2 className="flex items-center gap-2 text-base font-semibold text-[#172a25]">
        <Banknote className="size-5 text-[#176b5b]" aria-hidden="true" />
        Money
      </h2>
      <dl className="mt-4 divide-y divide-[#eef3f0]">
        <MoneyRow
          label="Revenue (succeeded payments)"
          value={formatMoney(overview.payments.revenue)}
        />
        <MoneyRow
          label="Platform fees collected"
          value={formatMoney(overview.payments.platformFees)}
        />
        <MoneyRow
          label="Refunded (succeeded refunds)"
          value={formatMoney(overview.payments.refunds.refundedAmount)}
          muted
        />
        <MoneyRow label="Net after refunds" value={formatMoney(net)} emphasis />
      </dl>
    </section>
  );
}

function MoneyRow({
  label,
  value,
  muted = false,
  emphasis = false,
}: {
  label: string;
  value: string;
  muted?: boolean;
  emphasis?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-3 py-3">
      <dt className="text-sm text-[#52665d]">{label}</dt>
      <dd
        className={cn(
          "text-[15px] font-semibold tabular-nums",
          emphasis
            ? "text-[#176b5b]"
            : muted
              ? "text-[#7c8c85]"
              : "text-[#172a25]",
        )}
      >
        {value}
      </dd>
    </div>
  );
}

function EngagementCard({ overview }: { overview: AdminDashboardOverview }) {
  const rows: {
    icon: LucideIcon;
    label: string;
    value: string;
    href: string;
  }[] = [
    {
      icon: MessagesSquare,
      label: "Conversations",
      value: formatCount(overview.messaging.conversations),
      href: "/admin/conversations",
    },
    {
      icon: MessagesSquare,
      label: "Messages",
      value: `${formatCount(overview.messaging.messages)} · ${formatCount(overview.messaging.unreadMessages)} unread`,
      href: "/admin/conversations",
    },
    {
      icon: Heart,
      label: "Favorites",
      value: formatCount(overview.favorites.total),
      href: "/admin/favorites",
    },
    {
      icon: Bell,
      label: "Notifications",
      value: `${formatCount(overview.notifications.total)} · ${formatCount(overview.notifications.unread)} unread`,
      href: "/admin/notifications",
    },
  ];

  return (
    <section className="rounded-2xl border border-[#dce5df] bg-white p-6 shadow-sm shadow-[#153b2f]/5">
      <h2 className="flex items-center gap-2 text-base font-semibold text-[#172a25]">
        <MessagesSquare className="size-5 text-[#176b5b]" aria-hidden="true" />
        Engagement
      </h2>
      <ul className="mt-4 divide-y divide-[#eef3f0]">
        {rows.map((row) => {
          const Icon = row.icon;
          return (
            <li key={row.label}>
              <Link
                href={row.href}
                className="group flex items-center gap-3 py-3"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#e6f2ed] text-[#176b5b] transition-colors group-hover:bg-[#176b5b] group-hover:text-white">
                  <Icon className="size-4.5" aria-hidden="true" />
                </span>
                <span className="flex-1 text-sm text-[#52665d]">
                  {row.label}
                </span>
                <span className="text-[15px] font-semibold text-[#172a25] tabular-nums group-hover:text-[#176b5b]">
                  {row.value}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function AdminOverviewSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true">
      <span className="sr-only">Loading analytics…</span>
      <div className="flex items-end justify-between gap-4">
        <div className="space-y-3">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-9 w-56" />
          <Skeleton className="h-5 w-80 max-w-full" />
        </div>
        <Skeleton className="h-10 w-40 rounded-full" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {["revenue", "users", "properties", "bookings"].map((key) => (
          <Skeleton key={key} className="h-36 rounded-2xl" />
        ))}
      </div>
      <Skeleton className="h-44 rounded-2xl" />
      <Skeleton className="h-80 rounded-2xl" />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {["a", "b", "c", "d", "e", "f"].map((key) => (
          <Skeleton key={key} className="h-56 rounded-2xl" />
        ))}
      </div>
      <Skeleton className="h-72 rounded-2xl" />
    </div>
  );
}
