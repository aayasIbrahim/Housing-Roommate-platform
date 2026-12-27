"use client";

import { ArrowLeft, ShieldAlert } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";

import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface AccessDeniedProps {
  title?: string;
  description?: string;

  primaryHref?: string | null;
  primaryLabel?: string;

  showBackButton?: boolean;

  children?: ReactNode;
  className?: string;
}

/**
 * "403" screen shown when a signed-in user may not see a page
 * (wrong role, blocked account, …). Rendered by `<RoleGuard>` by default.
 */
export function AccessDenied({
  title = "Access denied",
  description = "You don't have permission to view this page. If you think this is a mistake, please contact support.",
  primaryHref = "/",
  primaryLabel = "Go to home",
  showBackButton = true,
  children,
  className,
}: AccessDeniedProps) {
  const router = useRouter();

  return (
    <div
      className={cn(
        "flex min-h-[50vh] flex-col items-center justify-center px-4 py-16",
        className,
      )}
    >
      <div className="w-full max-w-md rounded-3xl border border-[#dce5df] bg-white p-6 text-center shadow-xl shadow-[#153b2f]/5 sm:p-10">
        <span className="mx-auto mb-5 flex size-14 items-center justify-center rounded-full bg-red-50 text-red-600 ring-1 ring-red-100">
          <ShieldAlert className="size-7" aria-hidden="true" />
        </span>
        <h1 className="text-2xl font-semibold tracking-tight text-[#172a25]">
          {title}
        </h1>
        <p className="mt-2 text-[15px] leading-6 text-muted-foreground">
          {description}
        </p>

        {children ??
          (primaryHref !== null || showBackButton ? (
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
              {showBackButton && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.back()}
                  className="h-11 gap-2 rounded-xl px-5 text-sm normal-case tracking-normal"
                >
                  <ArrowLeft className="size-4" aria-hidden="true" />
                  Go back
                </Button>
              )}
              {primaryHref !== null && (
                <Link
                  href={primaryHref}
                  className={cn(
                    buttonVariants(),
                    "h-11 gap-2 rounded-xl bg-[#176b5b] px-5 text-sm normal-case tracking-normal text-white shadow-md shadow-[#176b5b]/15 hover:bg-[#12594c]",
                  )}
                >
                  {primaryLabel}
                </Link>
              )}
            </div>
          ) : null)}
      </div>
    </div>
  );
}

export default AccessDenied;
