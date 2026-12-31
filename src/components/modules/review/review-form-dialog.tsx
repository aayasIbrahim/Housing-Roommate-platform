"use client";

import { useForm } from "@tanstack/react-form";

import { StarRatingInput } from "@/components/modules/review/rating-stars";
import { toastError } from "@/components/modules/owner-application/owner-application.shared";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { useCreateReview, useUpdateReview } from "@/hooks";
import type { Booking, Review, ReviewFormValues } from "@/types";
import { reviewFormSchema } from "@/validations/review.validation";

const textareaClassName =
  "rounded-xl border-[#dce5df] bg-white px-3.5 shadow-sm shadow-[#153b2f]/[0.03] focus-visible:border-[#38836d] focus-visible:ring-[#38836d]/15";

/**
 * "Write a review" dialog from a COMPLETED booking (seeker bookings
 * list). One review per booking; it starts PENDING and becomes visible
 * after an admin publishes it.
 */
export function WriteReviewDialog({
  booking,
  onClose,
}: {
  booking: Booking | null;
  onClose: () => void;
}) {
  return (
    <Dialog
      open={Boolean(booking)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="rounded-2xl sm:max-w-md">
        {booking && (
          // Remount per booking so the stars/comment start fresh.
          <WriteReviewForm
            key={booking.id}
            booking={booking}
            onClose={onClose}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

/**
 * "Edit review" dialog for the author's own PENDING review (published
 * reviews are frozen server-side).
 */
export function EditReviewDialog({
  review,
  onClose,
}: {
  review: Review | null;
  onClose: () => void;
}) {
  return (
    <Dialog
      open={Boolean(review)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="rounded-2xl sm:max-w-md">
        {review && (
          <EditReviewForm key={review.id} review={review} onClose={onClose} />
        )}
      </DialogContent>
    </Dialog>
  );
}

function WriteReviewForm({
  booking,
  onClose,
}: {
  booking: Booking;
  onClose: () => void;
}) {
  const { mutate: createReview, isPending } = useCreateReview();

  const form = useForm({
    defaultValues: { rating: 0, comment: "" } as ReviewFormValues,
    validators: { onSubmit: reviewFormSchema },
    onSubmit: ({ value }) => {
      const comment = value.comment.trim();
      createReview(
        {
          bookingId: booking.id,
          rating: value.rating,
          ...(comment ? { comment } : {}),
        },
        {
          onSuccess: () => {
            toast.add({
              title: "Review submitted",
              description:
                "Thanks! Your review will be visible once an admin approves it.",
              type: "success",
            });
            onClose();
          },
          onError: (err) => toastError(err, "Failed to submit this review."),
        },
      );
    },
  });

  return (
    <>
      <DialogHeader>
        <DialogTitle className="normal-case tracking-normal">
          Review your stay
        </DialogTitle>
        <DialogDescription>
          How was “{booking.property.title}”?
        </DialogDescription>
      </DialogHeader>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          form.handleSubmit();
        }}
        className="space-y-4"
      >
        <FieldGroup className="gap-4">
          <form.Field name="rating">
            {(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel
                    className="text-[13px] font-semibold text-[#263b35]"
                    htmlFor={field.name}
                  >
                    Your rating
                  </FieldLabel>
                  <div id={field.name}>
                    <StarRatingInput
                      value={field.state.value}
                      disabled={isPending}
                      onChange={(value) => field.handleChange(value)}
                    />
                  </div>
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              );
            }}
          </form.Field>

          <form.Field name="comment">
            {(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel
                    className="text-[13px] font-semibold text-[#263b35]"
                    htmlFor={field.name}
                  >
                    Comment <span className="font-normal">(optional)</span>
                  </FieldLabel>
                  <Textarea
                    id={field.name}
                    name={field.name}
                    rows={4}
                    placeholder="What was good, what could be better?"
                    value={field.state.value}
                    onChange={(event) => field.handleChange(event.target.value)}
                    onBlur={field.handleBlur}
                    className={textareaClassName}
                  />
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              );
            }}
          </form.Field>
        </FieldGroup>

        <div className="flex flex-wrap justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={isPending}
            onClick={onClose}
            className="rounded-xl px-4"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={isPending}
            className="rounded-xl px-4"
          >
            {isPending ? (
              <>
                <Spinner /> Submitting…
              </>
            ) : (
              "Submit review"
            )}
          </Button>
        </div>
      </form>
    </>
  );
}

function EditReviewForm({
  review,
  onClose,
}: {
  review: Review;
  onClose: () => void;
}) {
  const { mutate: updateReview, isPending } = useUpdateReview();

  const form = useForm({
    defaultValues: {
      rating: review.rating,
      comment: review.comment ?? "",
    } as ReviewFormValues,
    validators: { onSubmit: reviewFormSchema },
    onSubmit: ({ value }) => {
      // Backend: an empty comment clears it; rating is always sent.
      updateReview(
        {
          id: review.id,
          payload: { rating: value.rating, comment: value.comment.trim() },
        },
        {
          onSuccess: () => {
            toast.add({
              title: "Review updated",
              description: "Your pending review has been updated.",
              type: "success",
            });
            onClose();
          },
          onError: (err) => toastError(err, "Failed to update this review."),
        },
      );
    },
  });

  return (
    <>
      <DialogHeader>
        <DialogTitle className="normal-case tracking-normal">
          Edit your review
        </DialogTitle>
        <DialogDescription>
          “{review.property.title}” — still pending moderation, so you can
          update it.
        </DialogDescription>
      </DialogHeader>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          form.handleSubmit();
        }}
        className="space-y-4"
      >
        <FieldGroup className="gap-4">
          <form.Field name="rating">
            {(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel
                    className="text-[13px] font-semibold text-[#263b35]"
                    htmlFor={field.name}
                  >
                    Your rating
                  </FieldLabel>
                  <div id={field.name}>
                    <StarRatingInput
                      value={field.state.value}
                      disabled={isPending}
                      onChange={(value) => field.handleChange(value)}
                    />
                  </div>
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              );
            }}
          </form.Field>

          <form.Field name="comment">
            {(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel
                    className="text-[13px] font-semibold text-[#263b35]"
                    htmlFor={field.name}
                  >
                    Comment <span className="font-normal">(optional)</span>
                  </FieldLabel>
                  <Textarea
                    id={field.name}
                    name={field.name}
                    rows={4}
                    placeholder="What was good, what could be better?"
                    value={field.state.value}
                    onChange={(event) => field.handleChange(event.target.value)}
                    onBlur={field.handleBlur}
                    className={textareaClassName}
                  />
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              );
            }}
          </form.Field>
        </FieldGroup>

        <div className="flex flex-wrap justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={isPending}
            onClick={onClose}
            className="rounded-xl px-4"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={isPending}
            className="rounded-xl px-4"
          >
            {isPending ? (
              <>
                <Spinner /> Saving…
              </>
            ) : (
              "Save changes"
            )}
          </Button>
        </div>
      </form>
    </>
  );
}
