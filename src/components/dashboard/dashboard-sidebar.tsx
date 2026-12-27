"use client";

import {
  ChevronsUpDown,
  House,
  KeyRound,
  LogOut,
  UserRound,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import {
  formatRoleLabel,
  getUserDisplayName,
  getUserInitials,
} from "@/components/dashboard/dashboard.utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
} from "@/components/ui/sidebar";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import { useLogout } from "@/hooks";
import { getApiErrorMessage } from "@/lib/api-error";
import type { Role, User } from "@/types";

export interface DashboardNavItem {
  title: string;
  url: string;
  icon: LucideIcon;
}

export interface DashboardNavSection {
  title: string;
  items: DashboardNavItem[];
}

interface DashboardSidebarProps {
  /** Role sections from `@/routes` (adminRoutes / seekerRoutes / ownerRoutes). */
  sections: DashboardNavSection[];
  role: Role;
  user: User;
  /** Dashboard home the brand logo links to, e.g. "/seeker". */
  homeUrl: string;
}

/**
 * App sidebar built on the shadcn `Sidebar` primitives: brand header,
 * grouped nav sections with active highlighting + icon-collapse
 * tooltips, and a user menu footer (profile / change password / logout).
 * Collapsing and the mobile sheet behaviour come from shadcn itself
 * (`collapsible="icon"`, `SidebarTrigger` in the header).
 */
export function DashboardSidebar({
  sections,
  role,
  user,
  homeUrl,
}: DashboardSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { mutate: logout, isPending: isLoggingOut } = useLogout();

  const displayName = getUserDisplayName(user);

  // Longest matching URL wins, so "/seeker/properties/new" highlights
  // "Add Property" instead of the "/seeker/properties" overview link.
  const activeUrl = sections
    .flatMap((section) => section.items)
    .filter(
      (item) => pathname === item.url || pathname.startsWith(`${item.url}/`),
    )
    .sort((a, b) => b.url.length - a.url.length)[0]?.url;

  const handleLogout = () => {
    logout(undefined, {
      onSuccess: () => {
        router.push("/login");
        router.refresh();
      },
      onError: (err) => {
        toast.add({
          title: "Logout failed",
          description: getApiErrorMessage(
            err,
            "Something went wrong. Please try again",
          ),
          type: "error",
        });
      },
    });
  };

  return (
    <Sidebar collapsible="icon" variant="inset">
      {/* Brand */}
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              render={<Link href={homeUrl} />}
              className="hover:bg-transparent active:bg-transparent"
            >
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#176b5b] text-white shadow-sm shadow-[#176b5b]/30">
                <House className="size-4" aria-hidden="true" />
              </span>
              <span className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-semibold text-[#172a25]">
                  Nest<span className="text-[#176b5b]">Mate</span>
                </span>
                <span className="truncate text-xs text-muted-foreground">
                  {formatRoleLabel(role)} Dashboard
                </span>
              </span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      {/* Nav sections */}
      <SidebarContent>
        {sections.map((section) => (
          <SidebarGroup key={section.title}>
            <SidebarGroupLabel>{section.title}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = item.url === activeUrl;
                  return (
                    <SidebarMenuItem key={item.url}>
                      <SidebarMenuButton
                        render={<Link href={item.url} />}
                        isActive={isActive}
                        tooltip={item.title}
                        className={
                          isActive
                            ? "rounded-xl bg-[#176b5b] text-white shadow-sm shadow-[#176b5b]/25 hover:bg-[#176b5b] hover:text-white data-active:bg-[#176b5b] data-active:text-white"
                            : "rounded-xl"
                        }
                      >
                        <Icon aria-hidden="true" />
                        <span>{item.title}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarSeparator />

      {/* User menu */}
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <SidebarMenuButton
                    size="lg"
                    className="rounded-xl data-[popup-open]:bg-sidebar-accent"
                  />
                }
              >
                {user.imageUrl ? (
                  <img
                    src={user.imageUrl}
                    alt=""
                    className="size-8 shrink-0 rounded-full object-cover"
                  />
                ) : (
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#176b5b] text-xs font-semibold text-white">
                    {getUserInitials(user)}
                  </span>
                )}
                <span className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-semibold">{displayName}</span>
                  <span className="truncate text-xs text-muted-foreground">
                    {user.email}
                  </span>
                </span>
                <ChevronsUpDown
                  className="ml-auto size-4 text-muted-foreground"
                  aria-hidden="true"
                />
              </DropdownMenuTrigger>

              <DropdownMenuContent
                side="top"
                align="start"
                sideOffset={8}
                className="w-56 rounded-2xl bg-white p-2 shadow-xl shadow-[#153b2f]/10 ring-[#dce5df]"
              >
                {/* Base UI: GroupLabel must live inside a Menu.Group,
                    otherwise opening the menu throws (#31). */}
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="px-3 py-2 normal-case">
                    <span className="block text-sm font-semibold tracking-normal text-[#172a25]">
                      {displayName}
                    </span>
                    <span className="block truncate text-xs font-normal tracking-normal text-muted-foreground">
                      {user.email} · {formatRoleLabel(role)}
                    </span>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    className="cursor-pointer rounded-xl px-3 py-2.5 text-sm tracking-normal normal-case"
                    onClick={() => router.push(`${homeUrl}/profile`)}
                  >
                    <UserRound className="size-4" aria-hidden="true" />
                    Profile
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="cursor-pointer rounded-xl px-3 py-2.5 text-sm tracking-normal normal-case"
                    onClick={() => router.push("/change-password")}
                  >
                    <KeyRound className="size-4" aria-hidden="true" />
                    Change password
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="cursor-pointer rounded-xl px-3 py-2.5 text-sm tracking-normal normal-case"
                    onClick={() => router.push("/")}
                  >
                    <House className="size-4" aria-hidden="true" />
                    View public site
                  </DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  variant="destructive"
                  disabled={isLoggingOut}
                  className="cursor-pointer rounded-xl px-3 py-2.5 text-sm tracking-normal normal-case"
                  onClick={handleLogout}
                >
                  {isLoggingOut ? (
                    <Spinner className="size-4" aria-hidden="true" />
                  ) : (
                    <LogOut className="size-4" aria-hidden="true" />
                  )}
                  {isLoggingOut ? "Logging out…" : "Logout"}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}

export default DashboardSidebar;
