import { ArrowRight, Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";

import {
  PUBLIC_NAV_LINKS,
  SUPPORT_ADDRESS,
  SUPPORT_EMAIL,
  SUPPORT_PHONE,
} from "@/components/marketing/marketing.shared";
import { Logo } from "@/components/shared/logo";
import { Separator } from "@/components/ui/separator";

const SEEKER_LINKS = [
  { href: "/properties", label: "Browse properties" },
  { href: "/register", label: "Create an account" },
  { href: "/login", label: "Sign in" },
  { href: "/forgot-password", label: "Forgot password" },
];

const OWNER_LINKS = [
  { href: "/register", label: "List your property" },
  { href: "/about", label: "How NestMate works" },
  { href: "/contact", label: "Talk to support" },
];

const linkClassName =
  "text-sm text-[#40554d] transition-colors hover:text-[#176b5b] focus-visible:text-[#176b5b] focus-visible:outline-none";

/** Public site footer with brand, navigation, contact details and legal bar. */
export function MarketingFooter() {
  return (
    <footer className="mt-auto border-t border-[#dce5df] bg-white">
      <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div className="space-y-4">
            <Logo href="/" />
            <p className="max-w-sm text-sm leading-6 text-muted-foreground">
              NestMate connects people with verified homes and compatible
              roommates, so finding a place to live feels simple and safe.
            </p>
            <Link
              href="/properties"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#176b5b] transition-colors hover:text-[#0f4d41]"
            >
              Explore live listings
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>

          <div>
            <h2 className="text-xs font-semibold tracking-widest text-[#172a25] uppercase">
              Explore
            </h2>
            <ul className="mt-4 space-y-2.5">
              {PUBLIC_NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={linkClassName}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-8">
            <div>
              <h2 className="text-xs font-semibold tracking-widest text-[#172a25] uppercase">
                For seekers
              </h2>
              <ul className="mt-4 space-y-2.5">
                {SEEKER_LINKS.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className={linkClassName}>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="text-xs font-semibold tracking-widest text-[#172a25] uppercase">
                For owners
              </h2>
              <ul className="mt-4 space-y-2.5">
                {OWNER_LINKS.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className={linkClassName}>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div>
            <h2 className="text-xs font-semibold tracking-widest text-[#172a25] uppercase">
              Contact
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-[#40554d]">
              <li className="flex items-start gap-2.5">
                <Mail
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-[#176b5b]"
                />
                <a
                  href={`mailto:${SUPPORT_EMAIL}`}
                  className="transition-colors hover:text-[#176b5b]"
                >
                  {SUPPORT_EMAIL}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-[#176b5b]"
                />
                <span>{SUPPORT_PHONE}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-[#176b5b]"
                />
                <span>{SUPPORT_ADDRESS}</span>
              </li>
            </ul>
          </div>
        </div>

        <Separator className="my-8 bg-[#e5ede8]" />

        <div className="flex flex-col gap-2 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© NestMate. All rights reserved.</p>
          <p>Find your place. Find your people.</p>
        </div>
      </div>
    </footer>
  );
}
