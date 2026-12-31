import { Building2, Star } from "lucide-react";
import type { ReactNode } from "react";

import { AdminStatusBadge } from "@/components/admin/admin-status-badge";
import { formatDateTime } from "@/components/admin/admin.shared";
import { RatingStars } from "@/components/modules/review/rating-stars";
import type { Review } from "@/types";

/** Cover photo: the flagged primary image, else the first one. */
function reviewCoverImage(review: Review) {
  const images = review.property.images;
  return images.find((image) => image.isPrimary) ?? images[0];
}

/**
 * One review row (property thumb + stars + status) shared by the my,
 * admin and property review lists. Callers supply the people/context
 * line (`meta`) and their role-specific actions as children. A published
 * owner response renders as a quoted block under the comment.
 */
export function ReviewCard({
  review,
  meta,
  showStatus = true,
  children,
}: {
  review: Review;
  /** Extra line under the comment (author/property details, …). */
  meta?: ReactNode;
  /** Hide the moderation status pill (e.g. property pages are all published). */
  showStatus?: boolean;
  /** Action buttons rendered on the right. */
  children?: ReactNode;
}) {
  const cover = reviewCoverImage(review);

  return (
    <li className="flex flex-wrap items-start gap-4 rounded-2xl border border-[#dce5df] bg-white p-4 shadow-sm shadow-[#153b2f]/5">
      <span className="relative block size-16 shrink-0 overflow-hidden rounded-xl bg-[#e6f2ed]">
        {cover ? (
          // eslint-disable-next-line @next/next/no-img-element -- remote Cloudinary URLs, same as the property cards
          <img
            src={cover.url}
            alt={cover.altText ?? review.property.title}
            className="size-full object-cover"
            loading="lazy"
          />
        ) : (
          <span className="flex size-full items-center justify-center text-[#9db8ab]">
            <Building2 aria-hidden="true" className="size-6" />
          </span>
        )}
      </span>

      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-2">
          <span className="truncate text-sm font-semibold text-[#172a25]">
            {review.property.title}
          </span>
          {showStatus && <AdminStatusBadge status={review.status} />}
        </span>
        <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
          <RatingStars rating={review.rating} />
          <span className="inline-flex items-center gap-1">
            <Star aria-hidden="true" className="size-3.5" />
            {review.rating}/5
          </span>
          <span>{formatDateTime(review.createdAt)}</span>
          <span className="inline-flex items-center gap-1">
            <Building2 aria-hidden="true" className="size-3.5" />
            {review.property.city}
          </span>
        </span>
        {review.comment ? (
          <span className="mt-2 block text-sm whitespace-pre-wrap text-[#263b35]">
            {review.comment}
          </span>
        ) : (
          <span className="mt-2 block text-sm text-muted-foreground italic">
            No comment
          </span>
        )}
        {review.ownerResponse && (
          <span className="mt-3 block rounded-xl bg-[#f4f8f5] px-3.5 py-2.5 text-sm text-[#263b35]">
            <span className="mb-1 block text-xs font-semibold tracking-wide text-[#176b5b] uppercase">
              Owner response
              {review.ownerRespondedAt
                ? ` · ${formatDateTime(review.ownerRespondedAt)}`
                : ""}
            </span>
            <span className="whitespace-pre-wrap">{review.ownerResponse}</span>
          </span>
        )}
        {meta}
      </span>

      {children}
    </li>
  );
}
