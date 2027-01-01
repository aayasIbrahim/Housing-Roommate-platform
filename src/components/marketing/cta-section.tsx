import type { ReactNode } from "react";

import { LinkButton } from "@/components/shared/link-button";
import { cn } from "@/lib/utils";

interface CtaSectionProps {
  title?: string;
  description?: string;
  primaryLabel?: string;
  primaryHref?: string;
  secondaryLabel?: string;
  secondaryHref?: string;
  /** Extra content rendered under the buttons (e.g. a small note). */
  children?: ReactNode;
  className?: string;
}

/** Reusable dark-green call-to-action band shared by public pages. */
export function CtaSection({
  title = "Ready to find your next home?",
  description = "Create a free account to save listings, message owners and book securely. Owners can list a property in minutes.",
  primaryLabel = "Create free account",
  primaryHref = "/register",
  secondaryLabel = "Browse properties",
  secondaryHref = "/properties",
  children,
  className,
}: CtaSectionProps) {
  return (
    <section
      className={cn("mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8", className)}
    >
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#176b5b] via-[#14594c] to-[#0f4036] px-6 py-12 text-center shadow-xl shadow-[#153b2f]/15 sm:px-12 sm:py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-16 size-64 rounded-full bg-[#a7dfc8]/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-16 size-64 rounded-full bg-[#3d9a77]/25 blur-3xl"
        />
        <div className="relative mx-auto max-w-2xl">
          <h2 className="text-3xl font-semibold tracking-tight text-white [font-family:var(--font-display)] sm:text-4xl">
            {title}
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-[15px] leading-7 text-white/80">
            {description}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <LinkButton
              href={primaryHref}
              size="lg"
              className="rounded-full bg-white px-7 text-[#123f34] hover:bg-[#eef4ef]"
            >
              {primaryLabel}
            </LinkButton>
            <LinkButton
              href={secondaryHref}
              variant="outline"
              size="lg"
              className="rounded-full border-white/40 bg-transparent px-7 text-white hover:bg-white/10 hover:text-white"
            >
              {secondaryLabel}
            </LinkButton>
          </div>
          {children}
        </div>
      </div>
    </section>
  );
}
