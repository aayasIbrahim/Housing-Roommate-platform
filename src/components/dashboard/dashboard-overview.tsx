"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { AuthLoading } from "@/components/auth";
import { dashboardRoutesByRole } from "@/components/dashboard/dashboard-routesbyrole";
import {
  formatRoleLabel,
  getUserDisplayName,
} from "@/components/dashboard/dashboard.utils";
import { useGetMe } from "@/hooks";
import { dashboardPathByRole } from "@/routes";
import { Role } from "@/types";

interface DashboardOverviewProps {
  /** Force a role's sections. Defaults to the signed-in user's role. */
  role?: Role;
}

/**
 * Dashboard home content: a greeting for the signed-in user plus
 * quick-link cards for every section of their role (from `@/routes`).
 * Replace the cards with real stat widgets as the data hooks land.
 */
export function DashboardOverview({ role }: DashboardOverviewProps) {
  const { data, isPending } = useGetMe();
  const user = data?.data;

  if (isPending || !user) return <AuthLoading />;

  const activeRole = role ?? user.role;
  const homeUrl = dashboardPathByRole[activeRole];
  const sections = dashboardRoutesByRole[activeRole]
    .map((section) => ({
      ...section,
      items: section.items.filter((item) => item.url !== homeUrl),
    }))
    .filter((section) => section.items.length > 0);

  return (
    <div className="space-y-8">
      <div>
        <p className="inline-flex items-center gap-2 text-sm font-semibold text-[#176b5b]">
          <span className="size-1.5 rounded-full bg-[#3d9a77]" />
          {formatRoleLabel(activeRole)} Dashboard
        </p>
        <h1 className="mt-2 text-[28px] font-semibold tracking-tight text-[#172a25] sm:text-[34px]">
          Welcome back, {user.firstName}
        </h1>
        <p className="mt-1 text-[15px] leading-6 text-muted-foreground">
          {getUserDisplayName(user)} · everything for your NestMate{" "}
          {formatRoleLabel(activeRole).toLowerCase()} account in one place.
        </p>
      </div>

      {sections.map((section) => (
        <section key={section.title}>
          <h2 className="mb-3 text-xs font-semibold tracking-widest text-[#7c8c85] uppercase">
            {section.title}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {section.items.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.url}
                  href={item.url}
                  className="group rounded-2xl border border-[#dce5df] bg-white p-5 shadow-sm shadow-[#153b2f]/5 transition-all hover:-translate-y-0.5 hover:border-[#9fc5b2] hover:shadow-md hover:shadow-[#153b2f]/10"
                >
                  <span className="flex size-11 items-center justify-center rounded-xl bg-[#e6f2ed] text-[#176b5b] transition-colors group-hover:bg-[#176b5b] group-hover:text-white">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <span className="mt-4 flex items-center justify-between gap-2">
                    <span className="text-[15px] font-semibold text-[#172a25]">
                      {item.title}
                    </span>
                    <ArrowRight
                      className="size-4 shrink-0 text-[#9fc5b2] transition-all group-hover:translate-x-0.5 group-hover:text-[#176b5b]"
                      aria-hidden="true"
                    />
                  </span>
                  <span className="mt-1 block truncate text-xs text-muted-foreground">
                    {item.url}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}

export default DashboardOverview;
