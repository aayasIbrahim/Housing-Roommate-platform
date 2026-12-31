"use client";

import { Check, EyeOff, Pencil, RotateCcw, Trash2 } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import { personName } from "@/components/admin/admin.shared";
import { ReviewCard } from "@/components/modules/review/review-card";
import { EditReviewDialog } from "@/components/modules/review/review-form-dialog";
import {
  RATING_MIN_OPTIONS,
  REVIEW_STATUS_OPTIONS,
  canDeleteReview,
  canEditReview,
  canModerateReview,
} from "@/components/modules/review/review.shared";
import { ReviewsSkeleton } from "@/components/modules/review/reviews-skeleton";
import { toastError } from "@/components/modules/owner-application/owner-application.shared";
import {
  ClearFiltersButton,
  EmptyState,
  FilterSelect,
  InlineConfirm,
  ListErrorState,
  PageHeader,
  Pagination,
  SearchInput,
} from "@/components/shared";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import {
  useAdminReviews,
  useDebounce,
  useDeleteReview,
  useModerateReview,
  useMyReviews,
} from "@/hooks";
import { getApiErrorMessage } from "@/lib/api-error";
import { ReviewStatus } from "@/types/admin.types";
import type { ModerateReviewPayload, Review, ReviewListQuery } from "@/types";

const PAGE_LIMIT = 10;

export type ReviewsListVariant = "my" | "admin";

const VARIANT_COPY: Record<
  ReviewsListVariant,
  { eyebrow: string; title: string; description: string; empty: string }
> = {
  my: {
    eyebrow: "My reviews",
    title: "My Reviews",
    description:
      "Reviews you wrote for completed stays. Pending ones can still be edited or deleted until an admin publishes them.",
    empty: "When you review a completed booking, it will show up here.",
  },
  admin: {
    eyebrow: "Moderation queue",
    title: "Reviews",
    description:
      "Every review on the platform — publish or hide the pending ones waiting in the queue.",
    empty: "No reviews have been submitted yet.",
  },
};

function parseStatus(value: string | null): ReviewStatus | undefined {
  return (Object.values(ReviewStatus) as string[]).includes(value ?? "")
    ? (value as ReviewStatus)
    : undefined;
}

function parseRatingMin(value: string | null): number | undefined {
  const rating = Number(value);
  return Number.isInteger(rating) && rating >= 1 && rating <= 5
    ? rating
    : undefined;
}

function parsePage(value: string | null): number {
  const page = Number(value);
  return Number.isInteger(page) && page > 0 ? page : 1;
}

/**
 * Review lists: the author's own reviews (/seeker/reviews and
 * /owner/reviews, GET /reviews/my — edit/delete while PENDING) and the
 * admin moderation queue (/admin/reviews, GET /reviews/admin/all —
 * publish/hide while PENDING). Filters (status, search, rating, page)
 * live in the URL search params.
 * Must sit inside a <Suspense> boundary (reads `useSearchParams()`).
 */
export function ReviewsList({
  variant,
  heading,
}: {
  variant: ReviewsListVariant;
  /** Page-header overrides (e.g. the owner page reuses the "my" list). */
  heading?: Partial<{ eyebrow: string; title: string; description: string }>;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const status = parseStatus(searchParams.get("status"));
  const ratingMin = parseRatingMin(searchParams.get("ratingMin"));
  const searchTerm = searchParams.get("searchTerm") ?? "";
  const page = parsePage(searchParams.get("page"));

  const [searchInput, setSearchInput] = useState(searchTerm);
  const [editing, setEditing] = useState<Review | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [hidingId, setHidingId] = useState<string | null>(null);

  const query: ReviewListQuery = {
    page,
    limit: PAGE_LIMIT,
    sortBy: "createdAt",
    sortOrder: "desc",
    ...(status ? { status } : {}),
    ...(searchTerm.trim() ? { searchTerm: searchTerm.trim() } : {}),
    ...(variant === "admin" && ratingMin ? { ratingMin } : {}),
  };

  const myReviews = useMyReviews(query, variant === "my");
  const adminReviews = useAdminReviews(query, variant === "admin");
  const active = variant === "my" ? myReviews : adminReviews;

  const { mutate: deleteReview, isPending: isDeleting } = useDeleteReview();
  const { mutate: moderateReview, isPending: isModerating } =
    useModerateReview();

  const { data, isPending, isError, error, refetch } = active;
  const reviews = data?.data ?? [];
  const meta = data?.meta;

  const searchParamsRef = useRef(searchParams);
  searchParamsRef.current = searchParams;

  const updateParams = useCallback(
    (updates: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParamsRef.current.toString());
      for (const [key, value] of Object.entries(updates)) {
        if (value === null || value === "") params.delete(key);
        else params.set(key, value);
      }
      const queryString = params.toString();
      router.replace(queryString ? `${pathname}?${queryString}` : pathname, {
        scroll: false,
      });
    },
    [pathname, router],
  );

  useEffect(() => setSearchInput(searchTerm), [searchTerm]);

  const debouncedSearch = useDebounce(searchInput, 400);
  useEffect(() => {
    const trimmed = debouncedSearch.trim();
    if (trimmed !== searchTerm.trim()) {
      updateParams({ searchTerm: trimmed || null, page: "1" });
    }
  }, [debouncedSearch, searchTerm, updateParams]);

  const hasActiveFilters = Boolean(status || ratingMin || searchTerm.trim());

  function clearFilters() {
    setSearchInput("");
    updateParams({
      status: null,
      ratingMin: null,
      searchTerm: null,
      page: "1",
    });
  }

  function confirmDelete(review: Review) {
    deleteReview(review.id, {
      onSuccess: () => {
        toast.add({
          title: "Review deleted",
          description: "Your pending review has been deleted.",
          type: "success",
        });
        setDeletingId(null);
      },
      onError: (err) => {
        setDeletingId(null);
        toastError(err, "Failed to delete this review.");
      },
    });
  }

  function handleModerate(
    review: Review,
    next: ModerateReviewPayload["status"],
  ) {
    moderateReview(
      { id: review.id, payload: { status: next } },
      {
        onSuccess: () => {
          toast.add({
            title:
              next === ReviewStatus.PUBLISHED
                ? "Review published"
                : "Review hidden",
            description:
              next === ReviewStatus.PUBLISHED
                ? "The review is now visible to everyone."
                : "The review is now hidden from everyone.",
            type: "success",
          });
          setHidingId(null);
        },
        onError: (err) => {
          setHidingId(null);
          toastError(err, "Failed to moderate this review.");
        },
      },
    );
  }

  const copy = { ...VARIANT_COPY[variant], ...heading };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={copy.eyebrow}
        title={copy.title}
        description={copy.description}
      />

      <div
        className={
          variant === "admin"
            ? "grid gap-3 sm:grid-cols-[1fr_190px_170px]"
            : "grid gap-3 sm:grid-cols-[1fr_190px]"
        }
      >
        <SearchInput
          value={searchInput}
          onChange={setSearchInput}
          placeholder="Search comment, property, city or author…"
          ariaLabel="Search reviews"
        />
        <FilterSelect
          value={status ?? ""}
          onChange={(value) =>
            updateParams({ status: value || null, page: "1" })
          }
          ariaLabel="Filter by status"
        >
          <option value="">All statuses</option>
          {REVIEW_STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </FilterSelect>
        {variant === "admin" && (
          <FilterSelect
            value={ratingMin ? String(ratingMin) : ""}
            onChange={(value) =>
              updateParams({ ratingMin: value || null, page: "1" })
            }
            ariaLabel="Filter by minimum rating"
          >
            {RATING_MIN_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </FilterSelect>
        )}
      </div>

      {hasActiveFilters && <ClearFiltersButton onClick={clearFilters} />}

      {isPending ? (
        <ReviewsSkeleton />
      ) : isError ? (
        <ListErrorState
          title="Failed to load reviews"
          message={getApiErrorMessage(error, "Failed to load reviews.")}
          onRetry={() => void refetch()}
        />
      ) : reviews.length === 0 ? (
        <EmptyState
          title={
            hasActiveFilters
              ? "No reviews match these filters."
              : "No reviews yet."
          }
          description={hasActiveFilters ? undefined : copy.empty}
          action={
            hasActiveFilters ? (
              <Button
                type="button"
                variant="outline"
                onClick={clearFilters}
                className="mt-4 rounded-xl px-4"
              >
                <RotateCcw aria-hidden="true" className="size-4" />
                Clear filters
              </Button>
            ) : undefined
          }
        />
      ) : (
        <>
          <ul className="space-y-3">
            {reviews.map((review) => (
              <ReviewCard
                key={review.id}
                review={review}
                meta={
                  <span className="mt-1 block truncate text-xs text-muted-foreground">
                    {variant === "admin"
                      ? `By ${personName(review.author) || review.author.email}${review.author.email ? ` · ${review.author.email}` : ""}`
                      : review.status === ReviewStatus.PENDING
                        ? "Pending moderation — visible to everyone once an admin publishes it."
                        : review.status === ReviewStatus.HIDDEN
                          ? "Hidden by an admin — not visible to anyone."
                          : "Published — visible on the property page."}
                  </span>
                }
              >
                {variant === "my" &&
                (canEditReview(review) || canDeleteReview(review)) ? (
                  deletingId === review.id ? (
                    <InlineConfirm
                      message="Delete this pending review?"
                      confirmLabel="Delete"
                      busy={isDeleting}
                      onConfirm={() => confirmDelete(review)}
                      onCancel={() => setDeletingId(null)}
                    />
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {canEditReview(review) && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setEditing(review)}
                          className="rounded-lg px-3"
                        >
                          <Pencil aria-hidden="true" className="size-4" />
                          Edit
                        </Button>
                      )}
                      {canDeleteReview(review) && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setDeletingId(review.id)}
                          className="rounded-lg px-3 text-red-600 hover:text-red-700"
                        >
                          <Trash2 aria-hidden="true" className="size-4" />
                          Delete
                        </Button>
                      )}
                    </div>
                  )
                ) : variant === "admin" && canModerateReview(review) ? (
                  hidingId === review.id ? (
                    <InlineConfirm
                      message="Hide this review? The author will be notified."
                      confirmLabel="Hide review"
                      busy={isModerating}
                      onConfirm={() =>
                        handleModerate(review, ReviewStatus.HIDDEN)
                      }
                      onCancel={() => setHidingId(null)}
                    />
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      <Button
                        type="button"
                        size="sm"
                        disabled={isModerating}
                        onClick={() =>
                          handleModerate(review, ReviewStatus.PUBLISHED)
                        }
                        className="rounded-lg px-3"
                      >
                        <Check aria-hidden="true" className="size-4" />
                        Publish
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setHidingId(review.id)}
                        className="rounded-lg px-3 text-red-600 hover:text-red-700"
                      >
                        <EyeOff aria-hidden="true" className="size-4" />
                        Hide
                      </Button>
                    </div>
                  )
                ) : null}
              </ReviewCard>
            ))}
          </ul>

          {meta && (
            <Pagination
              page={meta.page}
              totalPages={meta.totalPages}
              total={meta.total}
              onPageChange={(nextPage) =>
                updateParams({ page: String(nextPage) })
              }
            />
          )}
        </>
      )}

      <EditReviewDialog review={editing} onClose={() => setEditing(null)} />
    </div>
  );
}
