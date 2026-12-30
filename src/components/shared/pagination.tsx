"use client";

import { ChevronLeft, ChevronRight, MoreHorizontal } from "lucide-react";

import { Button } from "@/components/ui/button";

interface PaginationProps {
  /** Current page (1-based); clamped into range internally. */
  page: number;
  totalPages: number;
  /** Total rows across all pages, shown as "(N total)". Omit to hide. */
  total?: number;
  onPageChange: (page: number) => void;
  /** Pages shown on each side of the current page. Default 1. */
  siblingCount?: number;
  /** Pages always shown at the start/end of the range. Default 1. */
  boundaryCount?: number;
  className?: string;
}

/** A page number, or an ellipsis standing in for a skipped range. */
export type PaginationItem = number | "ellipsis-start" | "ellipsis-end";

/**
 * Page numbers to render for `page` out of `totalPages`: the boundary
 * pages, the current page ± `siblingCount`, and an ellipsis where a range
 * is skipped. A gap of a single page is filled with that page's number
 * instead of an ellipsis.
 *
 * Examples (siblingCount=1, boundaryCount=1):
 * - page 1 of 3   -> [1, 2, 3]
 * - page 2 of 5   -> [1, 2, 3, 4, 5]
 * - page 5 of 10  -> [1, "ellipsis-start", 4, 5, 6, "ellipsis-end", 10]
 */
export function getPaginationItems(
  page: number,
  totalPages: number,
  siblingCount = 1,
  boundaryCount = 1,
): PaginationItem[] {
  if (totalPages <= 0) return [];

  const current = Math.min(Math.max(page, 1), totalPages);
  const pages = new Set<number>();

  for (let p = 1; p <= boundaryCount; p++) pages.add(p);
  for (let p = totalPages - boundaryCount + 1; p <= totalPages; p++) {
    if (p > 0) pages.add(p);
  }
  for (let p = current - siblingCount; p <= current + siblingCount; p++) {
    if (p >= 1 && p <= totalPages) pages.add(p);
  }

  const sorted = [...pages].sort((a, b) => a - b);
  const items: PaginationItem[] = [];

  sorted.forEach((p, index) => {
    if (index === 0) {
      items.push(p);
      return;
    }
    const previous = sorted[index - 1];
    if (p - previous === 2) {
      items.push(previous + 1);
    } else if (p - previous > 2) {
      items.push(p <= current ? "ellipsis-start" : "ellipsis-end");
    }
    items.push(p);
  });

  return items;
}

/**
 * Numbered pagination footer shared by every list screen (admin users,
 * admin audit logs, notifications, properties, owner applications, …).
 * Renders nothing when there is only one page. Pair with `meta` from the
 * paginated API response:
 * `<Pagination page={meta.page} totalPages={meta.totalPages} total={meta.total} onPageChange={...} />`
 */
export function Pagination({
  page,
  totalPages,
  total,
  onPageChange,
  siblingCount = 1,
  boundaryCount = 1,
  className,
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const currentPage = Math.min(Math.max(page, 1), totalPages);
  const items = getPaginationItems(
    currentPage,
    totalPages,
    siblingCount,
    boundaryCount,
  );

  return (
    <nav
      aria-label="Pagination"
      className={
        "flex flex-wrap items-center justify-between gap-3" +
        (className ? ` ${className}` : "")
      }
    >
      <p className="text-sm text-muted-foreground" aria-live="polite">
        Page {currentPage} of {totalPages}
        {total !== undefined ? ` (${total} total)` : ""}
      </p>

      <div className="flex flex-wrap items-center gap-1.5">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
          aria-label="Go to previous page"
          className="rounded-lg px-3"
        >
          <ChevronLeft aria-hidden="true" className="size-4" />
          Prev
        </Button>

        {items.map((item) =>
          typeof item === "number" ? (
            <Button
              key={item}
              type="button"
              variant={item === currentPage ? "default" : "outline"}
              size="sm"
              onClick={() => onPageChange(item)}
              aria-label={`Go to page ${item}`}
              aria-current={item === currentPage ? "page" : undefined}
              className="min-w-9 rounded-lg px-2"
            >
              {item}
            </Button>
          ) : (
            <span
              key={item}
              aria-hidden="true"
              className="flex size-9 items-center justify-center text-muted-foreground"
            >
              <MoreHorizontal className="size-4" />
              <span className="sr-only">More pages</span>
            </span>
          ),
        )}

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          aria-label="Go to next page"
          className="rounded-lg px-3"
        >
          Next
          <ChevronRight aria-hidden="true" className="size-4" />
        </Button>
      </div>
    </nav>
  );
}
