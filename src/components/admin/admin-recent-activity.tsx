"use client";

import { Building2, ScrollText } from "lucide-react";
import Link from "next/link";
import { useState, type ReactNode } from "react";

import { AdminStatusBadge } from "@/components/admin/admin-status-badge";
import {
  formatDate,
  formatDateTime,
  formatMoney,
  initials,
  personName,
} from "@/components/admin/admin.shared";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type {
  AdminDashboardOverview,
  RecentPayment,
  RecentPerson,
  RecentProperty,
} from "@/types";

type RecentTab = "users" | "properties" | "bookings" | "payments" | "auditLogs";

/** Recent activity from the overview response: newest 5 of each kind, tabbed. */
export function AdminRecentActivity({
  recent,
}: {
  recent: AdminDashboardOverview["recent"];
}) {
  const [tab, setTab] = useState<RecentTab>("users");

  return (
    <section className="rounded-2xl border border-[#dce5df] bg-white p-6 shadow-sm shadow-[#153b2f]/5">
      <h2 className="text-base font-semibold text-[#172a25]">
        Recent activity
      </h2>
      <p className="mt-0.5 text-sm text-muted-foreground">
        The newest records across NestMate
      </p>

      <Tabs
        value={tab}
        onValueChange={(value) => setTab(value as RecentTab)}
        className="mt-4"
      >
        <TabsList className="w-full max-w-full justify-start overflow-x-auto rounded-xl">
          <TabsTrigger value="users">Users</TabsTrigger>
          <TabsTrigger value="properties">Properties</TabsTrigger>
          <TabsTrigger value="bookings">Bookings</TabsTrigger>
          <TabsTrigger value="payments">Payments</TabsTrigger>
          <TabsTrigger value="auditLogs">Audit logs</TabsTrigger>
        </TabsList>

        <TabsContent value="users">
          <RecentList
            empty="No users yet."
            items={recent.users.map((user) => ({
              id: user.id,
              title: personName(user),
              subtitle: user.email,
              date: formatDate(user.createdAt),
              trailing: <AdminStatusBadge status={user.role} />,
              leading: <PersonAvatar person={user} />,
            }))}
          />
        </TabsContent>

        <TabsContent value="properties">
          <RecentList
            empty="No properties yet."
            viewAllHref="/admin/properties"
            items={recent.properties.map((property) => ({
              id: property.id,
              title: property.title,
              subtitle: `${property.city} · ${personName(property.owner)}`,
              date: formatDate(property.createdAt),
              trailing: <AdminStatusBadge status={property.status} />,
              leading: <PropertyThumb property={property} />,
            }))}
          />
        </TabsContent>

        <TabsContent value="bookings">
          <RecentList
            empty="No bookings yet."
            viewAllHref="/admin/bookings"
            items={recent.bookings.map((booking) => ({
              id: booking.id,
              title: booking.property.title,
              subtitle: `${personName(booking.seeker)} · moves in ${formatDate(booking.moveInDate)}`,
              date: formatDate(booking.createdAt),
              trailing: <AdminStatusBadge status={booking.status} />,
              leading: <PersonAvatar person={booking.seeker} />,
            }))}
          />
        </TabsContent>

        <TabsContent value="payments">
          <RecentList
            empty="No payments yet."
            viewAllHref="/admin/payments"
            items={recent.payments.map((payment) => ({
              id: payment.id,
              title: `${formatMoney(payment.amount, payment.currency)} · ${paymentPurposeLabel(payment)}`,
              subtitle: `${personName(payment.payer)} → ${personName(payment.owner)}`,
              date: formatDateTime(payment.paidAt ?? payment.createdAt),
              trailing: <AdminStatusBadge status={payment.status} />,
              leading: <PersonAvatar person={payment.payer} />,
            }))}
          />
        </TabsContent>

        <TabsContent value="auditLogs">
          <RecentList
            empty="No audit logs yet."
            viewAllHref="/admin/audit-logs"
            items={recent.auditLogs.map((log) => ({
              id: log.id,
              title: log.action,
              subtitle: log.actor
                ? `${personName(log.actor)} · ${log.actor.email}`
                : "System",
              date: formatDateTime(log.createdAt),
              trailing: (
                <span className="shrink-0 rounded-full bg-[#eef4ef] px-2.5 py-1 text-xs font-semibold text-[#176b5b]">
                  {log.targetType}
                </span>
              ),
              leading: (
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#e6f2ed] text-[#176b5b]">
                  <ScrollText className="size-4.5" aria-hidden="true" />
                </span>
              ),
            }))}
          />
        </TabsContent>
      </Tabs>
    </section>
  );
}

function paymentPurposeLabel(payment: RecentPayment): string {
  switch (payment.purpose) {
    case "BOOKING":
      return "Booking payment";
    case "RENT":
      return "Rent payment";
    case "SECURITY_DEPOSIT":
      return "Security deposit";
    case "PLATFORM_FEE":
      return "Platform fee";
    default:
      return "Payment";
  }
}

interface RecentItem {
  id: string;
  title: string;
  subtitle: string;
  date: string;
  leading: ReactNode;
  trailing: ReactNode;
}

function RecentList({
  items,
  empty,
  viewAllHref,
}: {
  items: RecentItem[];
  empty: string;
  viewAllHref?: string;
}) {
  if (items.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-[#cfe0d6] px-4 py-8 text-center text-sm text-muted-foreground">
        {empty}
      </p>
    );
  }

  return (
    <>
      <ul className="divide-y divide-[#eef3f0]">
        {items.map((item) => (
          <li key={item.id} className="flex items-center gap-3.5 py-3">
            {item.leading}
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold text-[#172a25]">
                {item.title}
              </span>
              <span className="block truncate text-xs text-muted-foreground">
                {item.subtitle}
              </span>
            </span>
            <span className="hidden shrink-0 text-xs text-muted-foreground sm:block">
              {item.date}
            </span>
            {item.trailing}
          </li>
        ))}
      </ul>
      {viewAllHref && (
        <p className="pt-3 text-right">
          <Link
            href={viewAllHref}
            className="text-xs font-semibold text-[#176b5b] hover:text-[#104c40] hover:underline"
          >
            View all
          </Link>
        </p>
      )}
    </>
  );
}

function PersonAvatar({ person }: { person: RecentPerson }) {
  const [imageError, setImageError] = useState(false);
  if (person.imageUrl && !imageError) {
    return (
      // biome-ignore lint/performance/noImgElement: external avatar URL, next/image needs a remote pattern for every host
      <img
        src={person.imageUrl}
        alt=""
        onError={() => setImageError(true)}
        className="size-10 shrink-0 rounded-full object-cover"
      />
    );
  }
  return (
    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#e6f2ed] text-sm font-semibold text-[#176b5b]">
      {initials(person)}
    </span>
  );
}

function PropertyThumb({ property }: { property: RecentProperty }) {
  const [imageError, setImageError] = useState(false);
  const url = property.images[0]?.url;
  if (url && !imageError) {
    return (
      // biome-ignore lint/performance/noImgElement: external property URL, next/image needs a remote pattern for every host
      <img
        src={url}
        alt=""
        onError={() => setImageError(true)}
        className="size-10 shrink-0 rounded-lg object-cover"
      />
    );
  }
  return (
    <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#e6f2ed] text-[#176b5b]">
      <Building2 className="size-4.5" aria-hidden="true" />
    </span>
  );
}
