import type { Metadata } from "next";
import { ArrowRight, Compass, Home, MessageSquare } from "lucide-react";

import { LinkButton, Logo } from "@/components/shared";

export const metadata: Metadata = {
  title: "Page not found",
  description: "The page you are looking for does not exist or may have moved.",
};

/** Global 404 page for unmatched URLs and `notFound()` calls. */
export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center bg-[#eef4ef] px-4 py-16">
      <div className="relative w-full max-w-lg">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 -right-16 size-48 rounded-full bg-[#cfe6d9]/70 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-16 -left-16 size-48 rounded-full bg-[#dcefe5]/80 blur-3xl"
        />

        <div className="relative text-center">
          <Logo href="/" size="lg" className="mb-8 justify-center" />

          <div className="rounded-3xl border border-[#dce5df] bg-white p-8 shadow-xl shadow-[#153b2f]/5 sm:p-10">
            <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-[#e6f2ed] text-[#176b5b]">
              <Compass aria-hidden="true" className="size-6" />
            </span>
            <p className="mt-5 text-xs font-semibold tracking-widest text-[#176b5b] uppercase">
              Error 404
            </p>
            <h1 className="mt-2 text-5xl font-semibold tracking-tight text-[#172a25] [font-family:var(--font-display)] sm:text-6xl">
              404
            </h1>
            <h2 className="mt-3 text-xl font-semibold tracking-tight text-[#172a25] sm:text-2xl">
              This page wandered off
            </h2>
            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted-foreground">
              The page you are looking for does not exist or may have moved.
              Let&apos;s get you back to somewhere familiar.
            </p>

            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <LinkButton href="/" className="rounded-full px-6">
                <Home aria-hidden="true" className="size-4" />
                Back to home
              </LinkButton>
              <LinkButton
                href="/properties"
                variant="outline"
                className="rounded-full px-6"
              >
                Browse properties
                <ArrowRight aria-hidden="true" className="size-4" />
              </LinkButton>
            </div>

            <p className="mt-5 text-sm text-muted-foreground">
              Need help?{" "}
              <a
                href="/contact"
                className="inline-flex items-center gap-1 font-semibold text-[#176b5b] underline-offset-4 hover:underline"
              >
                <MessageSquare aria-hidden="true" className="size-3.5" />
                Contact support
              </a>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
