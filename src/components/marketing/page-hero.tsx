import type { ReactNode } from "react";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface PageHeroProps {
  eyebrow: string;
  title: ReactNode;
  description: ReactNode;
  /** Optional buttons or extra content below the description. */
  children?: ReactNode;
  align?: "left" | "center";
  className?: string;
}

/** Reusable hero band for inner public pages. */
export function PageHero({
  eyebrow,
  title,
  description,
  children,
  align = "center",
  className,
}: PageHeroProps) {
  const centered = align === "center";

  return (
    <section
      className={cn(
        "relative overflow-hidden border-b border-[#dce5df] bg-[#eef4ef]",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full bg-[#cfe6d9]/60 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 -left-20 size-72 rounded-full bg-[#dcefe5]/70 blur-3xl"
      />
      <div
        className={cn(
          "relative mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8",
          centered && "text-center",
        )}
      >
        <div className={cn("max-w-3xl", centered && "mx-auto")}>
          <Badge
            variant="soft"
            className="rounded-full px-3 py-1 tracking-wide"
          >
            {eyebrow}
          </Badge>
          <h1 className="mt-5 text-4xl font-semibold leading-[1.12] tracking-tight text-[#172a25] [font-family:var(--font-display)] sm:text-5xl">
            {title}
          </h1>
          <p
            className={cn(
              "mt-5 max-w-2xl text-base leading-7 text-[#40554d] sm:text-lg",
              centered && "mx-auto",
            )}
          >
            {description}
          </p>
          {children && (
            <div
              className={cn(
                "mt-8 flex flex-wrap gap-3",
                centered && "justify-center",
              )}
            >
              {children}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
