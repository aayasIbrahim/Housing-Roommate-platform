import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  /** Small green label above the title. */
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  align?: "left" | "center";
  className?: string;
  /** Optional action rendered beside the heading (desktop). */
  action?: ReactNode;
}

/** Reusable marketing section heading with eyebrow, display title and intro copy. */
export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  className,
  action,
}: SectionHeadingProps) {
  const centered = align === "center";

  return (
    <div
      className={cn(
        "flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between",
        centered && "sm:flex-col sm:items-center",
        className,
      )}
    >
      <div className={cn("max-w-2xl", centered && "mx-auto text-center")}>
        {eyebrow && (
          <p
            className={cn(
              "inline-flex items-center gap-2 text-sm font-semibold text-[#176b5b]",
              centered && "justify-center",
            )}
          >
            <span className="size-1.5 rounded-full bg-[#3d9a77]" />
            {eyebrow}
          </p>
        )}
        <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#172a25] [font-family:var(--font-display)] sm:text-4xl">
          {title}
        </h2>
        {description && (
          <p
            className={cn(
              "mt-3 text-[15px] leading-7 text-muted-foreground",
              centered && "mx-auto",
            )}
          >
            {description}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
