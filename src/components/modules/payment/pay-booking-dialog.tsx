"use client";

import { useForm } from "@tanstack/react-form";
import { useState } from "react";

import { formatMoney } from "@/components/admin/admin.shared";
import {
  PAYMENT_PURPOSE_LABELS,
  bookingPayablePurposes,
} from "@/components/modules/payment/payment.shared";
import { selectClassName } from "@/components/modules/owner-application/owner-application.shared";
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
import { toast } from "@/components/ui/toast";
import { useCreateCheckout } from "@/hooks";
import { PaymentPurpose } from "@/types/admin.types";
import type { Booking, DecimalValue } from "@/types";
import {
  checkoutFormSchema,
  type CheckoutFormValues,
} from "@/validations/payment.validation";

/** What the server will charge for each purpose (mirrors payment.service.ts). */
function purposeAmountHint(booking: Booking, purpose: PaymentPurpose): string {
  const money = (value: DecimalValue) => formatMoney(value, booking.currency);
  switch (purpose) {
    case PaymentPurpose.SECURITY_DEPOSIT:
      return booking.securityDeposit
        ? `Security deposit: ${money(booking.securityDeposit)}`
        : "No security deposit on this booking";
    case PaymentPurpose.PLATFORM_FEE:
      return "Platform fee: calculated by the server from the rent";
    default:
      return `Rent amount: ${money(booking.rentAmount)} per period`;
  }
}

/**
 * "Pay for this booking" dialog (seeker side). The client only chooses
 * the purpose — owner, amount and currency come from the booking
 * snapshot server-side. On success the browser is redirected to the
 * Stripe hosted checkout URL; Stripe returns to /payment/success or
 * /payment/cancel afterwards.
 */
export function PayBookingDialog({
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
          // Remount per booking so the purpose/idempotency key start fresh.
          <PayBookingForm
            key={booking.id}
            booking={booking}
            onClose={onClose}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function PayBookingForm({
  booking,
  onClose,
}: {
  booking: Booking;
  onClose: () => void;
}) {
  const { mutate: createCheckout, isPending } = useCreateCheckout();
  // One key per dialog session: a retried submit replays the same payment
  // server-side instead of opening a second checkout.
  const [idempotencyKey] = useState(() =>
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `pay-${booking.id}-${Date.now()}`,
  );

  const form = useForm({
    defaultValues: {
      purpose: PaymentPurpose.BOOKING,
    } as CheckoutFormValues,
    validators: {
      onSubmit: checkoutFormSchema,
    },
    onSubmit: ({ value }) => {
      createCheckout(
        {
          purpose: value.purpose,
          bookingId: booking.id,
          idempotencyKey,
        },
        {
          onSuccess: (response) => {
            const { checkoutUrl, payment } = response.data;
            if (checkoutUrl) {
              window.location.href = checkoutUrl;
              return;
            }
            // Replay of a settled payment: nothing left to charge.
            toast.add({
              title:
                payment.status === "SUCCEEDED"
                  ? "Already paid"
                  : "Checkout no longer open",
              description:
                payment.status === "SUCCEEDED"
                  ? "This booking has already been paid for this purpose."
                  : "This payment is no longer waiting for checkout. Check your payments page for its status.",
              type: payment.status === "SUCCEEDED" ? "success" : "info",
            });
            onClose();
          },
          onError: (err) =>
            toastError(err, "Failed to start the payment checkout."),
        },
      );
    },
  });

  return (
    <>
      <DialogHeader>
        <DialogTitle className="normal-case tracking-normal">
          Pay for this booking
        </DialogTitle>
        <DialogDescription>
          {booking.property.title} · you'll be redirected to secure Stripe
          checkout to complete the payment.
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
          <form.Field name="purpose">
            {(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel
                    className="text-[13px] font-semibold text-[#263b35]"
                    htmlFor={field.name}
                  >
                    Payment purpose
                  </FieldLabel>
                  <select
                    id={field.name}
                    name={field.name}
                    value={field.state.value}
                    onChange={(event) =>
                      field.handleChange(event.target.value as PaymentPurpose)
                    }
                    onBlur={field.handleBlur}
                    className={selectClassName}
                  >
                    {bookingPayablePurposes(booking).map((purpose) => (
                      <option key={purpose} value={purpose}>
                        {PAYMENT_PURPOSE_LABELS[purpose]}
                      </option>
                    ))}
                  </select>
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              );
            }}
          </form.Field>

          <form.Subscribe selector={(state) => state.values.purpose}>
            {(purpose) => (
              <p className="text-sm text-muted-foreground">
                {purposeAmountHint(booking, purpose)}
                {purpose === PaymentPurpose.RENT
                  ? " Rent can be paid again for the next rental period."
                  : ""}
              </p>
            )}
          </form.Subscribe>
        </FieldGroup>

        <div className="flex flex-wrap justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={isPending}
            onClick={onClose}
            className="rounded-xl px-4"
          >
            Not now
          </Button>
          <Button
            type="submit"
            disabled={isPending}
            className="rounded-xl px-4"
          >
            {isPending ? (
              <>
                <Spinner /> Starting checkout…
              </>
            ) : (
              "Continue to payment"
            )}
          </Button>
        </div>
      </form>
    </>
  );
}
