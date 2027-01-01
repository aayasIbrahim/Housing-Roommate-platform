import type { Metadata } from "next";
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  HeartHandshake,
  Home,
  MessageSquare,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";

import {
  CtaSection,
  FeatureCard,
  PageHero,
  SectionHeading,
} from "@/components/marketing";
import { LinkButton } from "@/components/shared";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const metadata: Metadata = {
  title: "About",
  description:
    "Learn how NestMate makes shared living simpler, safer and more human for seekers and property owners.",
};

const VALUES = [
  {
    icon: ShieldCheck,
    title: "Trust first",
    description:
      "Listings are reviewed before publishing, owner profiles are verified, and every booking has clear terms.",
  },
  {
    icon: Eye,
    title: "Clarity always",
    description:
      "Rent, stay period, amenities and house rules are shown upfront, so there are no awkward surprises later.",
  },
  {
    icon: HeartHandshake,
    title: "People over places",
    description:
      "A home is more than four walls. We help you find spaces and people that feel right together.",
  },
];

const SEEKER_STEPS = [
  "Create your free profile and verify your email",
  "Browse or search verified published properties",
  "Save favourites and message owners directly",
  "Send a booking request and pay securely",
  "Leave a review after your stay",
];

const OWNER_STEPS = [
  "Apply to become a verified owner",
  "Add photos, rent, amenities and house rules",
  "Submit your listing for review",
  "Manage booking requests from your dashboard",
  "Track payments and respond to reviews",
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About NestMate"
        title="Making shared living feel simple, safe and human."
        description="NestMate started with a simple idea: finding a home and the right people to share it with should not feel like a gamble. We bring verified listings, clear communication and secure bookings into one thoughtful platform."
      >
        <LinkButton href="/properties" className="rounded-full px-6">
          Browse properties
          <ArrowRight aria-hidden="true" className="size-4" />
        </LinkButton>
        <LinkButton
          href="/contact"
          variant="outline"
          className="rounded-full border-[#b9d4c6] bg-white/70 px-6 text-[#172a25] hover:bg-white"
        >
          Get in touch
        </LinkButton>
      </PageHero>

      {/* Story */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <SectionHeading
              eyebrow="Our story"
              title="A calmer way to find your next home"
              description="Housing searches are often scattered across group posts, screenshots and uncertain phone calls. NestMate brings the whole journey together: a trusted place to discover homes, understand the terms and talk to the people behind them."
            />
            <ul className="mt-6 space-y-3 text-sm leading-6 text-[#40554d]">
              <li className="flex items-start gap-2.5">
                <CheckCircle2
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-[#176b5b]"
                />
                Built for both sides of the move: people looking for a home and
                owners who want reliable tenants.
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-[#176b5b]"
                />
                Designed around real details: rent, stay length, amenities,
                reviews and direct messaging.
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-[#176b5b]"
                />
                Backed by a review and reporting flow so the community can help
                keep listings honest.
              </li>
            </ul>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Card className="rounded-2xl border border-[#dce5df] bg-white shadow-sm ring-0 [--card-spacing:--spacing(5)]">
              <CardHeader className="gap-2">
                <span className="flex size-10 items-center justify-center rounded-xl bg-[#e6f2ed] text-[#176b5b]">
                  <Home aria-hidden="true" className="size-5" />
                </span>
                <CardTitle className="text-base font-semibold tracking-normal text-[#172a25] normal-case">
                  For seekers
                </CardTitle>
                <CardDescription className="text-sm leading-6">
                  Find a room, apartment or shared home that matches your budget
                  and routines.
                </CardDescription>
              </CardHeader>
            </Card>
            <Card className="rounded-2xl border border-[#dce5df] bg-white shadow-sm ring-0 [--card-spacing:--spacing(5)] sm:translate-y-6">
              <CardHeader className="gap-2">
                <span className="flex size-10 items-center justify-center rounded-xl bg-[#e6f2ed] text-[#176b5b]">
                  <Users aria-hidden="true" className="size-5" />
                </span>
                <CardTitle className="text-base font-semibold tracking-normal text-[#172a25] normal-case">
                  For owners
                </CardTitle>
                <CardDescription className="text-sm leading-6">
                  Reach serious seekers with clear listings and an organised
                  request flow.
                </CardDescription>
              </CardHeader>
            </Card>
            <Card className="rounded-2xl border border-[#dce5df] bg-[#176b5b] text-white shadow-sm ring-0 [--card-spacing:--spacing(5)] sm:col-span-2">
              <CardHeader className="gap-2">
                <span className="flex size-10 items-center justify-center rounded-xl bg-white/15 text-white">
                  <Sparkles aria-hidden="true" className="size-5" />
                </span>
                <CardTitle className="text-base font-semibold tracking-normal text-white normal-case">
                  One shared standard
                </CardTitle>
                <CardDescription className="text-sm leading-6 text-white/80">
                  Verified listings, honest details and respectful communication
                  from everyone on the platform.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="border-y border-[#dce5df] bg-white">
        <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <SectionHeading
            eyebrow="What we stand for"
            title="Values that shape every listing"
            description="These principles guide how we review properties, build features and support our community."
            align="center"
          />
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {VALUES.map((value) => (
              <FeatureCard key={value.title} {...value} />
            ))}
          </div>
        </div>
      </section>

      {/* How it works for each role */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <SectionHeading
          eyebrow="How it works"
          title="A clear journey for seekers and owners"
          description="From the first search to the final review, every step is designed to be easy to follow."
          align="center"
        />
        <div className="mt-10 grid gap-4 lg:grid-cols-2">
          <Card className="rounded-3xl border border-[#dce5df] bg-white shadow-sm ring-0 [--card-spacing:--spacing(7)]">
            <CardHeader className="gap-3">
              <span className="flex size-11 items-center justify-center rounded-xl bg-[#e6f2ed] text-[#176b5b]">
                <Search aria-hidden="true" className="size-5" />
              </span>
              <CardTitle className="text-xl font-semibold tracking-normal text-[#172a25] normal-case [font-family:var(--font-display)]">
                For seekers
              </CardTitle>
              <CardDescription className="text-sm leading-6">
                Everything you need to go from browsing to moving in.
              </CardDescription>
            </CardHeader>
            <div className="px-(--card-spacing)">
              <ol className="space-y-3 text-sm text-[#40554d]">
                {SEEKER_STEPS.map((step, index) => (
                  <li key={step} className="flex items-start gap-3">
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[#e6f2ed] text-xs font-bold text-[#176b5b]">
                      {index + 1}
                    </span>
                    <span className="pt-0.5 leading-6">{step}</span>
                  </li>
                ))}
              </ol>
              <LinkButton href="/properties" className="mt-6 rounded-full px-5">
                Browse properties
                <ArrowRight aria-hidden="true" className="size-4" />
              </LinkButton>
            </div>
          </Card>

          <Card className="rounded-3xl border border-[#dce5df] bg-white shadow-sm ring-0 [--card-spacing:--spacing(7)]">
            <CardHeader className="gap-3">
              <span className="flex size-11 items-center justify-center rounded-xl bg-[#e6f2ed] text-[#176b5b]">
                <Home aria-hidden="true" className="size-5" />
              </span>
              <CardTitle className="text-xl font-semibold tracking-normal text-[#172a25] normal-case [font-family:var(--font-display)]">
                For owners
              </CardTitle>
              <CardDescription className="text-sm leading-6">
                Publish, manage and grow your listing with confidence.
              </CardDescription>
            </CardHeader>
            <div className="px-(--card-spacing)">
              <ol className="space-y-3 text-sm text-[#40554d]">
                {OWNER_STEPS.map((step, index) => (
                  <li key={step} className="flex items-start gap-3">
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[#e6f2ed] text-xs font-bold text-[#176b5b]">
                      {index + 1}
                    </span>
                    <span className="pt-0.5 leading-6">{step}</span>
                  </li>
                ))}
              </ol>
              <LinkButton href="/register" className="mt-6 rounded-full px-5">
                Become an owner
                <ArrowRight aria-hidden="true" className="size-4" />
              </LinkButton>
            </div>
          </Card>
        </div>
      </section>

      <section className="border-t border-[#dce5df] bg-[#eef4ef]">
        <div className="mx-auto flex w-full max-w-7xl flex-col items-start justify-between gap-4 px-4 py-10 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#176b5b] shadow-sm">
              <MessageSquare aria-hidden="true" className="size-5" />
            </span>
            <div>
              <p className="text-sm font-semibold text-[#172a25]">
                Still have questions?
              </p>
              <p className="mt-0.5 text-sm text-muted-foreground">
                Our support team is happy to help you get started.
              </p>
            </div>
          </div>
          <LinkButton
            href="/contact"
            variant="outline"
            className="rounded-full border-[#b9d4c6] bg-white px-5"
          >
            Contact support
          </LinkButton>
        </div>
      </section>

      <CtaSection className="py-16 sm:py-20" />
    </>
  );
}
