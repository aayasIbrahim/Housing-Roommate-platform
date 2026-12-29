import type { ReactNode } from "react";

interface EmptyStateProps {
  title: string;
  description?: string;
  /** Optional icon rendered above the title. */
  icon?: ReactNode;
  /** Optional action (e.g. a "Clear filters" button) below the text. */
  action?: ReactNode;
}

/** Dashed-border placeholder for lists with no rows to show. */
export function EmptyState({
  title,
  description,
  icon,
  action,
}: EmptyStateProps) {
  return (
    <div className="rounded-2xl border border-dashed border-[#cfe0d6] bg-white p-8 text-center">
      {icon}
      <p className={`text-sm font-medium text-[#263b35] ${icon ? "mt-3" : ""}`}>
        {title}
      </p>
      {description && (
        <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
          {description}
        </p>
      )}
      {action}
    </div>
  );
}
