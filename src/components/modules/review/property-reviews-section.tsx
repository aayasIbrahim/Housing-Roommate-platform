"use client";

import { MessageSquareReply, Star } from "lucide-react";
import { useState } from "react";

import { personName } from "@/components/admin/admin.shared";
import { ReviewCard } from "@/components/modules/review/review-card";
import { RatingStars } from "@/components/modules/review/rating-stars";
import { RespondReviewDialog } from "@/components/modules/review/respond-dialog";
import { canRespondToReview } from "@/components/modules/review/review.shared";
import { ReviewsSkeleton } from "@/components/modules/review/reviews-skeleton";
import { EmptyState, ListErrorState, Pagination } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useGetMe,
  usePropertyRatingSummary,
  usePropertyReviews,
} from "@/hooks";
import { getApiErrorMessage } from "@/lib/api-error";
import type { Review } from "@/types";

const PAGE_LIMIT = 10;
const DISTRIBUTION_STARS = [5, 4, 3, 2, 1] as const;

/**
 * Published reviews for one property plus its rating summary, shown on
 * the seeker property detail page and (with responses enabled for the
 * owner) on the owner reviews page. The signed-in property owner gets a
 * "Respond" action on each published review.
 */
export function PropertyReviewsSection({
  propertyId,
  ownerId,
}: {
  propertyId: string;
  /** The property's owner — enables owner responses when it is the signed-in user. */
  ownerId?: string;
}) {
  const [page, setPage] = useState(1);
  const [responding, setResponding] = useState<Review | null>(null);
  const { data: meData } = useGetMe();

  const summary = usePropertyRatingSummary(propertyId);
  const { data, isPending, isError, error, refetch } = usePropertyReviews(
    propertyId,
    {
      page,
      limit: PAGE_LIMIT,
      sortBy: "createdAt",
      sortOrder: "desc",
    },
  );

  const reviews = data?.data ?? [];
  const meta = data?.meta;
  const summaryData = summary.data?.data;
  const isOwner = Boolean(ownerId) && meData?.data.id === ownerId;

  return (
    <section aria-label="Property reviews" className="space-y-4">
      <h2 className="text-lg font-semibold text-[#172a25]">Reviews</h2>

      {summary.isPending ? (
        <Skeleton className="h-28 rounded-2xl" />
      ) : summary.isError ? null : summaryData ? (
        <div className="flex flex-wrap items-center gap-6 rounded-2xl border border-[#dce5df] bg-white p-5 shadow-sm shadow-[#153b2f]/5">
          <div className="text-center">
            <p className="text-3xl font-bold text-[#172a25]">
              {summaryData.averageRating ?? "—"}
            </p>
            {summaryData.averageRating != null && (
              <RatingStars rating={Math.round(summaryData.averageRating)} />
            )}
            <p className="mt-1 text-xs text-muted-foreground">
              {summaryData.totalReviews} review
              {summaryData.totalReviews === 1 ? "" : "s"}
            </p>
          </div>
          <div className="min-w-48 flex-1 space-y-1.5">
            {DISTRIBUTION_STARS.map((stars) => {
              const count = summaryData.distribution[String(stars)] ?? 0;
              const width =
                summaryData.totalReviews > 0
                  ? Math.round((count / summaryData.totalReviews) * 100)
                  : 0;
              return (
                <div key={stars} className="flex items-center gap-2 text-xs">
                  <span className="inline-flex w-8 items-center gap-0.5 text-muted-foreground">
                    <Star aria-hidden="true" className="size-3.5" />
                    {stars}
                  </span>
                  <span className="h-2 flex-1 overflow-hidden rounded-full bg-[#e6f2ed]">
                    <span
                      className="block h-full rounded-full bg-amber-400"
                      style={{ width: `${width}%` }}
                    />
                  </span>
                  <span className="w-6 text-right text-muted-foreground">
                    {count}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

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
          title="No published reviews yet."
          description="Reviews from completed stays will appear here once an admin publishes them."
        />
      ) : (
        <>
          <ul className="space-y-3">
            {reviews.map((review) => (
              <ReviewCard
                key={review.id}
                review={review}
                showStatus={false}
                meta={
                  <span className="mt-1 block truncate text-xs text-muted-foreground">
                    By {personName(review.author) || review.author.email}
                    {review.author.email ? ` · ${review.author.email}` : ""}
                  </span>
                }
              >
                {isOwner && canRespondToReview(review) && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setResponding(review)}
                    className="rounded-lg px-3"
                  >
                    <MessageSquareReply aria-hidden="true" className="size-4" />
                    {review.ownerResponse ? "Edit response" : "Respond"}
                  </Button>
                )}
              </ReviewCard>
            ))}
          </ul>

          {meta && meta.totalPages > 1 && (
            <Pagination
              page={meta.page}
              totalPages={meta.totalPages}
              total={meta.total}
              onPageChange={setPage}
            />
          )}
        </>
      )}

      <RespondReviewDialog
        review={responding}
        onClose={() => setResponding(null)}
      />
    </section>
  );
}
