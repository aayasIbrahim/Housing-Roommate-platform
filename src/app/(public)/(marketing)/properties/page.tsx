import type { Metadata } from "next";
import { Search, ShieldCheck, Sparkles } from "lucide-react";

import {
  CtaSection,
  PageHero,
  PublicPropertiesBrowser,
} from "@/components/marketing";
import { LinkButton } from "@/components/shared";

export const metadata: Metadata = {
  title: "Browse Properties",
  description:
    "Explore verified homes and shared spaces available on NestMate. Filter by city or keyword and find your next place.",
};

export default function PropertiesPage() {
  return (
    <>
      <PageHero
        eyebrow="Browse homes"
        title="Find a place that fits your life"
        description="Explore verified listings from NestMate owners. Search by keyword or city, compare rent and open a listing to see the full details."
      >
        <LinkButton href="/register" className="rounded-full px-6">
          <Sparkles aria-hidden="true" className="size-4" />
          Create free account
        </LinkButton>
        <LinkButton
          href="/contact"
          variant="outline"
          className="rounded-full border-[#b9d4c6] bg-white/70 px-6 text-[#172a25] hover:bg-white"
        >
          <ShieldCheck aria-hidden="true" className="size-4" />
          Talk to support
        </LinkButton>
      </PageHero>

      <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="mb-6 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <Search aria-hidden="true" className="size-4 text-[#176b5b]" />
          Live published listings only. Sign in to contact an owner or send a
          booking request.
        </div>
        <PublicPropertiesBrowser />
      </section>

      <CtaSection
        className="pb-16 sm:pb-20"
        title="Have a room or property to share?"
        description="Join NestMate as an owner, publish your listing and connect with seekers who are ready to move in."
        primaryLabel="List your property"
        primaryHref="/register"
        secondaryLabel="Learn about NestMate"
        secondaryHref="/about"
      />
    </>
  );
}
