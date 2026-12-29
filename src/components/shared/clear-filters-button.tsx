"use client";

import { RotateCcw } from "lucide-react";

/** The small "Clear filters" text button shown above filtered lists. */
export function ClearFiltersButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#176b5b] hover:text-[#104c40] hover:underline"
    >
      <RotateCcw aria-hidden="true" className="size-3.5" />
      Clear filters
    </button>
  );
}
