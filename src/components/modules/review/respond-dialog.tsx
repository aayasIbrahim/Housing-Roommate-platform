"use client";

import { useForm } from "@tanstack/react-form";

import { RatingStars } from "@/components/modules/review/rating-stars";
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
import { useRespondToReview } from "@/hooks";
import type { Review } from "@/types";
import { respondReviewSchema } from "@/validations/review.validation";

const textareaClassName =
  "rounded-xl border-[#dce5df] bg-white px-3.5 shadow-sm shadow-[#153b2f]/[0.03] focus-visible:border-[#38836d] focus-visible:ring-[#38836d]/15";

/**
 * Owner response dialog for a PUBLISHED review on the owner's property.
 * Replaces any previous response (the backend overwrites it).
 */
export function RespondReviewDialog({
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
          // Remount per review so the response field starts from the saved value.
          <RespondReviewForm
            key={review.id}
            review={review}
            onClose={onClose}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function RespondReviewForm({
  review,
  onClose,
}: {
  review: Review;
  onClose: () => void;
}) {
  const { mutate: respond, isPending } = useRespondToReview();

  const form = useForm({
    defaultValues: { ownerResponse: review.ownerResponse ?? "" },
    validators: { onSubmit: respondReviewSchema },
    onSubmit: ({ value }) => {
      respond(
        {
          id: review.id,
          payload: { ownerResponse: value.ownerResponse.trim() },
        },
        {
          onSuccess: () => {
            toast.add({
              title: "Response saved",
              description: "Your response is now shown under the review.",
              type: "success",
            });
            onClose();
          },
          onError: (err) => toastError(err, "Failed to save this response."),
        },
      );
    },
  });

  return (
    <>
      <DialogHeader>
        <DialogTitle className="normal-case tracking-normal">
          Respond to review
        </DialogTitle>
        <DialogDescription>
          <span className="mb-2 flex items-center gap-2">
            <RatingStars rating={review.rating} /> {review.rating}/5 · “
            {review.property.title}”
          </span>
          {review.comment
            ? `“${review.comment}”`
            : "The reviewer left no comment."}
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
          <form.Field name="ownerResponse">
            {(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel
                    className="text-[13px] font-semibold text-[#263b35]"
                    htmlFor={field.name}
                  >
                    Your response
                  </FieldLabel>
                  <Textarea
                    id={field.name}
                    name={field.name}
                    rows={4}
                    placeholder="Thank the reviewer, address their concerns…"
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
            ) : review.ownerResponse ? (
              "Update response"
            ) : (
              "Publish response"
            )}
          </Button>
        </div>
      </form>
    </>
  );
}
