"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";

interface PaginationProps {
  /** Current page (1-based). */
  page: number;
  totalPages: number;
  /** Total rows across all pages, shown as "(N total)". */
  total: number;
  onPageChange: (page: number) => void;
}

/**
 * Prev/Next pagination footer shared by every list screen (admin users,
 * notifications, properties, owner applications, …). Renders nothing when
 * there is only one page. Pair with `meta` from the paginated API response:
 * `<Pagination page={meta.page} totalPages={meta.totalPages} total={meta.total} onPageChange={...} />`
 */
export function Pagination({
  page,
  totalPages,
  total,
  onPageChange,
}: PaginationProps) {
  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-between">
      <p className="text-sm text-muted-foreground">
        Page {page} of {totalPages} ({total} total)
      </p>
      <div className="flex gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="rounded-lg px-3"
        >
          <ChevronLeft aria-hidden="true" className="size-4" />
          Prev
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="rounded-lg px-3"
        >
          Next
          <ChevronRight aria-hidden="true" className="size-4" />
        </Button>
      </div>
    </div>
  );
}
