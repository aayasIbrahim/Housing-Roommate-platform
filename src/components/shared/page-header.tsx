import type { ReactNode } from "react";

interface PageHeaderProps {
  /** Small green section label above the title (e.g. "Management"). */
  eyebrow: string;
  title: string;
  description?: string;
  /** Optional right-aligned action (e.g. an "Add property" button). */
  action?: ReactNode;
}

/** Standard dashboard page heading: eyebrow + title + intro line. */
export function PageHeader({
  eyebrow,
  title,
  description,
  action,
}: PageHeaderProps) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <p className="inline-flex items-center gap-2 text-sm font-semibold text-[#176b5b]">
          <span className="size-1.5 rounded-full bg-[#3d9a77]" />
          {eyebrow}
        </p>
        <h1 className="mt-2 text-[28px] font-semibold tracking-tight text-[#172a25] sm:text-[34px]">
          {title}
        </h1>
        {description && (
          <p className="mt-1 max-w-2xl text-[15px] leading-6 text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      {action}
    </div>
  );
}
