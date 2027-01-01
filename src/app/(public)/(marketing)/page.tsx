import type { Metadata } from "next";
import {
  ArrowRight,
  Bath,
  BedDouble,
  BadgeCheck,
  CheckCircle2,
  CreditCard,
  HeartHandshake,
  MapPin,
  MessageSquare,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
} from "lucide-react";
import Link from "next/link";

import {
  CtaSection,
  FeatureCard,
  PublicPropertiesShowcase,
  SectionHeading,
} from "@/components/marketing";
import { LinkButton } from "@/components/shared";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const metadata: Metadata = {
  title: {
    absolute: "NestMate | Find Your Place, Find Your People",
  },
  description:
    "NestMate helps you find verified homes, connect with compatible roommates, and book a place to call home.",
};

const TRUST_POINTS = [
  "Verified owners and listings",
  "Transparent rent and stay terms",
  "Direct messaging before you book",
  "Secure booking and payment flow",
];

const STEPS = [
  {
    title: "Tell us what feels like home",
    description:
      "Create a free profile, share your budget, preferred areas and the kind of housemate you get along with.",
  },
  {
    title: "Discover homes that fit",
    description:
      "Browse verified listings, compare rent and amenities, and save the places that match your lifestyle.",
  },
  {
    title: "Book, chat and move in",
    description:
      "Message owners directly, send a booking request and pay securely through NestMate once everything feels right.",
  },
];

const FEATURES = [
  {
    icon: ShieldCheck,
    title: "Verified listings",
    description:
      "Every property is reviewed before it goes live, so you can explore with confidence.",
  },
  {
    icon: HeartHandshake,
    title: "Roommate minded",
    description:
      "Find shared spaces and people whose habits and expectations line up with yours.",
  },
  {
    icon: MessageSquare,
    title: "Direct messaging",
    description:
      "Ask questions, agree on details and keep every conversation in one tidy inbox.",
  },
  {
    icon: CreditCard,
    title: "Secure payments",
    description:
      "Book with a clear payment flow and keep receipts for every step of your stay.",
  },
];

const STATS = [
  {
    value: "Verified",
    label: "Owners and listings reviewed before publishing",
  },
  { value: "Direct", label: "Message owners without leaving the platform" },
  {
    value: "Simple",
    label: "One account to search, book and manage your stay",
  },
  { value: "Safe", label: "Secure checkout with transparent booking details" },
];

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-[#dce5df] bg-[#eef4ef]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 right-[-10%] size-[28rem] rounded-full bg-[#cfe6d9]/70 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-40 left-[-8%] size-96 rounded-full bg-[#dcefe5]/80 blur-3xl"
        />

        <div className="relative mx-auto grid w-full max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:px-8 lg:py-24">
          <div>
            <Badge
              variant="soft"
              className="rounded-full px-3 py-1 tracking-wide"
            >
              <Sparkles aria-hidden="true" className="size-3.5" />
              Find your place, find your people
            </Badge>
            <h1 className="mt-6 text-4xl font-semibold leading-[1.08] tracking-tight text-[#172a25] [font-family:var(--font-display)] sm:text-5xl lg:text-6xl">
              A place to call home,
              <span className="block text-[#176b5b]">
                with people who feel like home.
              </span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-[#40554d] sm:text-lg">
              NestMate brings verified homes, thoughtful roommates and secure
              bookings together in one calm place. Search at your pace, talk to
              owners directly and move in with confidence.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <LinkButton
                href="/properties"
                size="lg"
                className="rounded-full px-7"
              >
                <Search aria-hidden="true" className="size-4" />
                Browse properties
              </LinkButton>
              <LinkButton
                href="/register"
                variant="outline"
                size="lg"
                className="rounded-full border-[#b9d4c6] bg-white/70 px-7 text-[#172a25] hover:bg-white"
              >
                Create free account
                <ArrowRight aria-hidden="true" className="size-4" />
              </LinkButton>
            </div>

            <p className="mt-4 text-sm text-muted-foreground">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-semibold text-[#176b5b] underline-offset-4 hover:underline"
              >
                Sign in
              </Link>
            </p>

            <ul className="mt-8 grid gap-2.5 text-sm text-[#40554d] sm:grid-cols-2">
              {TRUST_POINTS.map((point) => (
                <li key={point} className="flex items-start gap-2">
                  <CheckCircle2
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0 text-[#176b5b]"
                  />
                  {point}
                </li>
              ))}
            </ul>
          </div>

          {/* Hero preview card */}
          <div className="relative mx-auto w-full max-w-md lg:max-w-none">
            <div
              aria-hidden="true"
              className="absolute -inset-4 rounded-[2.25rem] bg-gradient-to-tr from-[#cfe6d9] via-[#eef4ef] to-transparent blur-2xl"
            />
            <div className="relative rounded-3xl border border-[#dce5df] bg-white p-5 shadow-xl shadow-[#153b2f]/10 sm:p-6">
              <div className="relative flex aspect-[4/3] flex-col justify-between overflow-hidden rounded-2xl bg-[#176b5b] p-5 text-white">
                <img
                  src="https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=85"
                  alt="Bright modern apartment living room"
                  className="absolute inset-0 size-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-b from-black/15 via-black/5 to-black/65"
                />
                <div className="relative flex items-start justify-between gap-3">
                  <Badge className="rounded-full bg-white/95 text-[#176b5b] hover:bg-white">
                    <BadgeCheck aria-hidden="true" className="size-3.5" />
                    Verified listing
                  </Badge>
                  <span className="rounded-full bg-black/25 px-2.5 py-1 text-[11px] font-medium backdrop-blur">
                    Featured
                  </span>
                </div>
                <div className="relative flex items-end justify-between gap-4">
                  <div>
                    <p className="text-xs font-medium text-white/75 uppercase tracking-widest">
                      Your next chapter
                    </p>
                    <p className="mt-1 max-w-[14rem] text-2xl font-semibold leading-tight [font-family:var(--font-display)]">
                      A bright home in the heart of the city
                    </p>
                  </div>
                  <BedDouble
                    aria-hidden="true"
                    className="hidden size-16 shrink-0 text-white/25 sm:block"
                  />
                </div>
              </div>

              <div className="mt-4 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#172a25]">
                    Sunlit 2-bedroom apartment
                  </p>
                  <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                    <MapPin aria-hidden="true" className="size-3.5 shrink-0" />
                    Gulshan, Dhaka
                  </p>
                </div>
                <p className="shrink-0 text-right text-base font-bold text-[#176b5b]">
                  $850
                  <span className="block text-[10px] font-medium text-muted-foreground">
                    per month
                  </span>
                </p>
              </div>

              <div className="mt-4 flex flex-wrap gap-2 text-xs text-[#40554d]">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f1f7f4] px-3 py-1.5">
                  <BedDouble aria-hidden="true" className="size-3.5" />2 beds
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f1f7f4] px-3 py-1.5">
                  <Bath aria-hidden="true" className="size-3.5" />1 bath
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f1f7f4] px-3 py-1.5">
                  <Users aria-hidden="true" className="size-3.5" />
                  Up to 3 guests
                </span>
              </div>
            </div>

            <div className="absolute -right-4 top-8 hidden items-center gap-2.5 rounded-2xl border border-[#dce5df] bg-white px-4 py-3 shadow-lg shadow-[#153b2f]/10 md:flex">
              <span className="flex size-9 items-center justify-center rounded-xl bg-[#e6f2ed] text-[#176b5b]">
                <Star aria-hidden="true" className="size-4" />
              </span>
              <div>
                <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wide">
                  Match score
                </p>
                <p className="text-sm font-semibold text-[#172a25]">94% fit</p>
              </div>
            </div>

            <div className="absolute -bottom-5 -left-4 hidden items-center gap-2.5 rounded-2xl border border-[#dce5df] bg-white px-4 py-3 shadow-lg shadow-[#153b2f]/10 md:flex">
              <span className="flex size-9 items-center justify-center rounded-xl bg-[#e6f2ed] text-[#176b5b]">
                <ShieldCheck aria-hidden="true" className="size-4" />
              </span>
              <div>
                <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wide">
                  Owner
                </p>
                <p className="text-sm font-semibold text-[#172a25]">Verified</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick stats */}
      <section className="border-b border-[#dce5df] bg-white">
        <div className="mx-auto grid w-full max-w-7xl grid-cols-2 gap-6 px-4 py-10 sm:px-6 lg:grid-cols-4 lg:px-8">
          {STATS.map((stat) => (
            <div key={stat.label}>
              <p className="text-2xl font-semibold text-[#176b5b] [font-family:var(--font-display)]">
                {stat.value}
              </p>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <SectionHeading
          eyebrow="How NestMate works"
          title="Three simple steps to your next chapter"
          description="Whether you are searching for a room or opening your door to a new housemate, NestMate keeps every step clear."
          action={
            <LinkButton
              href="/about"
              variant="outline"
              className="rounded-full px-5"
            >
              Learn more
              <ArrowRight aria-hidden="true" className="size-4" />
            </LinkButton>
          }
        />
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {STEPS.map((step, index) => (
            <Card
              key={step.title}
              className="h-full gap-3 rounded-2xl border border-[#dce5df] bg-white shadow-sm ring-0 [--card-spacing:--spacing(6)]"
            >
              <CardHeader className="gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-[#176b5b] text-sm font-bold text-white">
                  {index + 1}
                </span>
                <CardTitle className="text-base font-semibold tracking-normal text-[#172a25] normal-case">
                  {step.title}
                </CardTitle>
                <CardDescription className="text-sm leading-6">
                  {step.description}
                </CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </section>

      {/* Featured listings */}
      <section className="border-y border-[#dce5df] bg-white">
        <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <SectionHeading
            eyebrow="Fresh listings"
            title="Homes waiting for someone like you"
            description="Browse the newest published properties from verified NestMate owners."
            action={
              <LinkButton
                href="/properties"
                variant="outline"
                className="rounded-full px-5"
              >
                View all properties
                <ArrowRight aria-hidden="true" className="size-4" />
              </LinkButton>
            }
          />
          <PublicPropertiesShowcase className="mt-10" />
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <SectionHeading
          eyebrow="Why NestMate"
          title="Everything you need to feel at home"
          description="We combine practical tools with a calm, human experience, so you can focus on the move, not the admin."
          align="center"
        />
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((feature) => (
            <FeatureCard key={feature.title} {...feature} />
          ))}
        </div>
      </section>

      {/* Audiences */}
      <section className="border-t border-[#dce5df] bg-[#eef4ef]">
        <div className="mx-auto grid w-full max-w-7xl gap-4 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8">
          <Card className="gap-4 rounded-3xl border border-[#dce5df] bg-white shadow-sm ring-0 [--card-spacing:--spacing(7)]">
            <CardHeader className="gap-3">
              <span className="flex size-11 items-center justify-center rounded-xl bg-[#e6f2ed] text-[#176b5b]">
                <Search aria-hidden="true" className="size-5" />
              </span>
              <CardTitle className="text-xl font-semibold tracking-normal text-[#172a25] normal-case [font-family:var(--font-display)]">
                Looking for a place?
              </CardTitle>
              <CardDescription className="text-sm leading-6">
                Compare homes by rent, city and amenities, talk to owners and
                keep your shortlist in one place.
              </CardDescription>
            </CardHeader>
            <div className="px-(--card-spacing)">
              <LinkButton href="/properties" className="rounded-full px-5">
                Start browsing
                <ArrowRight aria-hidden="true" className="size-4" />
              </LinkButton>
            </div>
          </Card>

          <Card className="gap-4 rounded-3xl border border-[#dce5df] bg-white shadow-sm ring-0 [--card-spacing:--spacing(7)]">
            <CardHeader className="gap-3">
              <span className="flex size-11 items-center justify-center rounded-xl bg-[#e6f2ed] text-[#176b5b]">
                <ShieldCheck aria-hidden="true" className="size-5" />
              </span>
              <CardTitle className="text-xl font-semibold tracking-normal text-[#172a25] normal-case [font-family:var(--font-display)]">
                Have a place to share?
              </CardTitle>
              <CardDescription className="text-sm leading-6">
                List your property, reach verified seekers and manage booking
                requests and reviews from one dashboard.
              </CardDescription>
            </CardHeader>
            <div className="px-(--card-spacing)">
              <LinkButton href="/register" className="rounded-full px-5">
                List your property
                <ArrowRight aria-hidden="true" className="size-4" />
              </LinkButton>
            </div>
          </Card>
        </div>
      </section>

      <CtaSection className="py-16 sm:py-20" />
    </>
  );
}
