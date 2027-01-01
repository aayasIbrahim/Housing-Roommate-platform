"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { PUBLIC_NAV_LINKS } from "@/components/marketing/marketing.shared";
import { LinkButton } from "@/components/shared/link-button";
import { Logo } from "@/components/shared/logo";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function isActivePath(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Sticky public site header with desktop nav, auth links and mobile menu. */
export function MarketingNavbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#dce5df]/80 bg-[#f7faf8]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:h-18 lg:px-8">
        <Logo href="/" size="sm" />

        <nav
          aria-label="Public pages"
          className="hidden items-center gap-1 md:flex"
        >
          {PUBLIC_NAV_LINKS.map((link) => {
            const active = isActivePath(pathname, link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-full px-4 py-2 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-[#38836d]/40 focus-visible:outline-none",
                  active
                    ? "bg-[#e6f2ed] text-[#176b5b]"
                    : "text-[#40554d] hover:bg-[#eef4ef] hover:text-[#176b5b]",
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <LinkButton
            href="/login"
            variant="ghost"
            size="sm"
            className="rounded-full px-4 text-[#40554d] hover:bg-[#eef4ef] hover:text-[#176b5b]"
          >
            Sign in
          </LinkButton>
          <LinkButton href="/register" size="sm" className="rounded-full px-5">
            Get started
          </LinkButton>
        </div>

        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          aria-controls="public-mobile-menu"
          onClick={() => setMobileOpen((open) => !open)}
          className="rounded-full text-[#172a25] hover:bg-[#eef4ef] md:hidden"
        >
          {mobileOpen ? (
            <X aria-hidden="true" className="size-5" />
          ) : (
            <Menu aria-hidden="true" className="size-5" />
          )}
        </Button>
      </div>

      {mobileOpen && (
        <div
          id="public-mobile-menu"
          className="border-t border-[#dce5df] bg-white px-4 pt-3 pb-5 shadow-lg shadow-[#153b2f]/5 md:hidden"
        >
          <nav aria-label="Mobile public pages" className="flex flex-col gap-1">
            {PUBLIC_NAV_LINKS.map((link) => {
              const active = isActivePath(pathname, link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "rounded-xl px-4 py-3 text-sm font-medium transition-colors",
                    active
                      ? "bg-[#e6f2ed] text-[#176b5b]"
                      : "text-[#40554d] hover:bg-[#eef4ef]",
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <LinkButton
              href="/login"
              variant="outline"
              className="rounded-xl px-4"
            >
              Sign in
            </LinkButton>
            <LinkButton href="/register" className="rounded-xl px-4">
              Get started
            </LinkButton>
          </div>
        </div>
      )}
    </header>
  );
}
