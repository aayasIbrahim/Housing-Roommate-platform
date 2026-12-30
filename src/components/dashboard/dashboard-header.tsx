"use client";

import { Bell, MessageSquare } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { dashboardRoutesByRole } from "@/components/dashboard/dashboard-routesbyrole";
import {
  formatRoleLabel,
  getUserInitials,
} from "@/components/dashboard/dashboard.utils";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { useUnreadMessageCount, useUnreadNotificationCount } from "@/hooks";
import { dashboardPathByRole } from "@/routes";
import { Role, type User } from "@/types";

interface DashboardHeaderProps {
  user: User;
  role: Role;
}

/**
 * Dashboard top bar (shadcn pattern): `SidebarTrigger` (collapses the
 * sidebar on desktop, opens the sheet on mobile), a breadcrumb that
 * follows the current route, and the messages/notifications shortcuts
 * for the signed-in user's role.
 */
export function DashboardHeader({ user, role }: DashboardHeaderProps) {
  const pathname = usePathname();
  const dashboardPrefix = dashboardPathByRole[role];
  // Polls in the background (see the hook) so the badge stays current
  // without a reload; 0 means no badge is rendered at all.
  const { data: unreadData } = useUnreadNotificationCount();
  const unreadCount = unreadData?.data.unreadCount ?? 0;
  // Unread-message badge on the inbox shortcut (admins oversee threads under
  // /conversations and are never a participant, so their count is always 0).
  const { data: unreadMessageData } = useUnreadMessageCount(
    role !== Role.ADMIN,
  );
  const unreadMessageCount = unreadMessageData?.data.unreadCount ?? 0;
  const messagesHref =
    role === Role.ADMIN
      ? `${dashboardPrefix}/conversations`
      : `${dashboardPrefix}/messages`;

  const currentTitle =
    dashboardRoutesByRole[role]
      .flatMap((section) => section.items)
      .filter(
        (item) => pathname === item.url || pathname.startsWith(`${item.url}/`),
      )
      .sort((a, b) => b.url.length - a.url.length)[0]?.title ?? "Overview";

  const iconLinkClassName =
    "flex size-9 items-center justify-center rounded-full text-[#40554d] transition-colors hover:bg-[#eef4ef] hover:text-[#176b5b]";

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-2 border-b border-[#dce5df] bg-white/90 px-4 backdrop-blur lg:px-6">
      <SidebarTrigger className="-ml-1" />
      <Separator orientation="vertical" className="mx-2 h-4" />

      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem className="hidden md:block">
            <BreadcrumbLink render={<Link href={dashboardPrefix} />}>
              {formatRoleLabel(role)} Dashboard
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator className="hidden md:block" />
          <BreadcrumbItem>
            <BreadcrumbPage>{currentTitle}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="ml-auto flex items-center gap-1">
        <Link
          href={messagesHref}
          aria-label={
            unreadMessageCount > 0
              ? `Messages, ${unreadMessageCount} unread`
              : "Messages"
          }
          className={`${iconLinkClassName} relative`}
        >
          <MessageSquare className="size-5" aria-hidden="true" />
          {unreadMessageCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#176b5b] px-1 text-[10px] font-bold text-white">
              {unreadMessageCount > 9 ? "9+" : unreadMessageCount}
            </span>
          )}
        </Link>
        <Link
          href={`${dashboardPrefix}/notifications`}
          aria-label={
            unreadCount > 0
              ? `Notifications, ${unreadCount} unread`
              : "Notifications"
          }
          className={`${iconLinkClassName} relative`}
        >
          <Bell className="size-5" aria-hidden="true" />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </Link>
        <Link
          href={`${dashboardPrefix}/profile`}
          aria-label="Your profile"
          className="ml-1 shrink-0 rounded-full focus-visible:ring-2 focus-visible:ring-[#38836d]/40 focus-visible:outline-none"
        >
          {user.imageUrl ? (
            <img
              src={user.imageUrl}
              alt=""
              className="size-9 rounded-full object-cover"
            />
          ) : (
            <span className="flex size-9 items-center justify-center rounded-full bg-[#176b5b] text-sm font-semibold text-white">
              {getUserInitials(user)}
            </span>
          )}
        </Link>
      </div>
    </header>
  );
}
