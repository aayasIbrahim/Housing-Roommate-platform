"use client";

import { useForm } from "@tanstack/react-form";

import { formatPropertyDate } from "@/components/modules/property/property.shared";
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
import { useCancelBooking } from "@/hooks";
import type { Booking } from "@/types";
import { cancelBookingFormSchema } from "@/validations/booking.validation";

const textareaClassName =
  "rounded-xl border-[#dce5df] bg-white px-3.5 shadow-sm shadow-[#153b2f]/[0.03] focus-visible:border-[#38836d] focus-visible:ring-[#38836d]/15";

/**
 * Cancel confirmation dialog with an optional reason (TanStack Form),
 * shared by the seeker, owner and admin booking lists. The backend
 * decides who may cancel; an admin cancellation is audited server-side.
 */
export function CancelBookingDialog({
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
          // Remount per booking so the reason field starts empty.
          <CancelBookingForm
            key={booking.id}
            booking={booking}
            onClose={onClose}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function CancelBookingForm({
  booking,
  onClose,
}: {
  booking: Booking;
  onClose: () => void;
}) {
  const { mutate: cancelBooking, isPending } = useCancelBooking();

  const form = useForm({
    defaultValues: { cancellationReason: "" },
    validators: {
      onSubmit: cancelBookingFormSchema,
    },
    onSubmit: ({ value }) => {
      const reason = value.cancellationReason.trim();
      cancelBooking(
        {
          id: booking.id,
          payload: reason ? { cancellationReason: reason } : {},
        },
        {
          onSuccess: () => {
            toast.add({
              title: "Booking cancelled",
              description: `The booking for "${booking.property.title}" has been cancelled.`,
              type: "success",
            });
            onClose();
          },
          onError: (err) => toastError(err, "Failed to cancel this booking."),
        },
      );
    },
  });

  return (
    <>
      <DialogHeader>
        <DialogTitle className="normal-case tracking-normal">
          Cancel this booking?
        </DialogTitle>
        <DialogDescription>
          {booking.property.title} · move-in{" "}
          {formatPropertyDate(booking.moveInDate)}
          {booking.moveOutDate
            ? ` · move-out ${formatPropertyDate(booking.moveOutDate)}`
            : ""}
          . This cannot be undone.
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
          <form.Field name="cancellationReason">
            {(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel
                    className="text-[13px] font-semibold text-[#263b35]"
                    htmlFor={field.name}
                  >
                    Reason <span className="font-normal">(optional)</span>
                  </FieldLabel>
                  <Textarea
                    id={field.name}
                    name={field.name}
                    rows={3}
                    placeholder="Why is this booking being cancelled?"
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
            Keep booking
          </Button>
          <Button
            type="submit"
            variant="destructive"
            disabled={isPending}
            className="rounded-xl px-4"
          >
            {isPending ? (
              <>
                <Spinner /> Cancelling…
              </>
            ) : (
              "Cancel booking"
            )}
          </Button>
        </div>
      </form>
    </>
  );
}
