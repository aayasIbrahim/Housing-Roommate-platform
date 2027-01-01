"use client";

import { Home, RotateCcw, TriangleAlert } from "lucide-react";
import { useEffect } from "react";

import { LinkButton, Logo } from "@/components/shared";
import { Button } from "@/components/ui/button";

function getErrorDigest(error: unknown): string | null {
  if (typeof error !== "object" || error === null || !("digest" in error)) {
    return null;
  }
  const digest = (error as { digest?: unknown }).digest;
  return typeof digest === "string" && digest ? digest : null;
}

/**
 * Root error boundary: catches runtime errors below the root layout and
 * lets the visitor retry the failed segment or return home.
 */
export default function RootError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const digest = getErrorDigest(error);

  return (
    <main className="flex flex-1 flex-col items-center justify-center bg-[#eef4ef] px-4 py-16">
      <div className="w-full max-w-lg text-center">
        <Logo href="/" size="lg" className="mb-8 justify-center" />

        <div className="rounded-3xl border border-[#dce5df] bg-white p-8 shadow-xl shadow-[#153b2f]/5 sm:p-10">
          <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
            <TriangleAlert aria-hidden="true" className="size-6" />
          </span>
          <p className="mt-5 text-xs font-semibold tracking-widest text-[#176b5b] uppercase">
            Unexpected error
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#172a25] [font-family:var(--font-display)] sm:text-3xl">
            Something went wrong
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted-foreground">
            An unexpected problem interrupted this page. Try again, and if it
            keeps happening, head back home and we will help you find your way.
          </p>

          {digest && (
            <p className="mt-3 text-xs text-muted-foreground">
              Reference: <span className="font-mono">{digest}</span>
            </p>
          )}

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button
              type="button"
              onClick={() => retry()}
              className="rounded-full px-6"
            >
              <RotateCcw aria-hidden="true" className="size-4" />
              Try again
            </Button>
            <LinkButton
              href="/"
              variant="outline"
              className="rounded-full px-6"
            >
              <Home aria-hidden="true" className="size-4" />
              Back to home
            </LinkButton>
          </div>
        </div>
      </div>
    </main>
  );
}
