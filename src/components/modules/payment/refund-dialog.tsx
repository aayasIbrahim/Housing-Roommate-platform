"use client";

import { useForm } from "@tanstack/react-form";

import { formatMoney } from "@/components/admin/admin.shared";
import {
  PAYMENT_PURPOSE_LABELS,
  refundableAmount,
} from "@/components/modules/payment/payment.shared";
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
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { useCreateRefund } from "@/hooks";
import type { Payment } from "@/types";
import { makeRefundFormSchema } from "@/validations/payment.validation";

const inputClassName =
  "rounded-xl border-[#dce5df] bg-white px-3.5 shadow-sm shadow-[#153b2f]/[0.03] focus-visible:border-[#38836d] focus-visible:ring-[#38836d]/15";

/**
 * Refund confirmation dialog (payee owner or ADMIN), mirroring
 * CancelBookingDialog. Leaving the amount blank refunds the full
 * refundable balance; the backend re-validates the amount server-side.
 */
export function RefundDialog({
  payment,
  onClose,
}: {
  payment: Payment | null;
  onClose: () => void;
}) {
  return (
    <Dialog
      open={Boolean(payment)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="rounded-2xl sm:max-w-md">
        {payment && (
          // Remount per payment so the fields start empty.
          <RefundForm key={payment.id} payment={payment} onClose={onClose} />
        )}
      </DialogContent>
    </Dialog>
  );
}

function RefundForm({
  payment,
  onClose,
}: {
  payment: Payment;
  onClose: () => void;
}) {
  const { mutate: createRefund, isPending } = useCreateRefund();
  const refundable = refundableAmount(payment);

  const form = useForm({
    defaultValues: { amount: "", reason: "" },
    validators: {
      onSubmit: makeRefundFormSchema(refundable),
    },
    onSubmit: ({ value }) => {
      const amount = value.amount.trim();
      const reason = value.reason.trim();
      createRefund(
        {
          id: payment.id,
          payload: {
            ...(amount ? { amount: Number(amount) } : {}),
            ...(reason ? { reason } : {}),
          },
        },
        {
          onSuccess: () => {
            toast.add({
              title: "Refund initiated",
              description: `The refund for ${formatMoney(payment.amount, payment.currency)} (${PAYMENT_PURPOSE_LABELS[payment.purpose].toLowerCase()}) has been initiated.`,
              type: "success",
            });
            onClose();
          },
          onError: (err) => toastError(err, "Failed to initiate this refund."),
        },
      );
    },
  });

  return (
    <>
      <DialogHeader>
        <DialogTitle className="normal-case tracking-normal">
          Refund this payment?
        </DialogTitle>
        <DialogDescription>
          {PAYMENT_PURPOSE_LABELS[payment.purpose]} ·{" "}
          {formatMoney(payment.amount, payment.currency)} · refundable{" "}
          {formatMoney(refundable, payment.currency)}. The money goes back to
          the payer through Stripe.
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
          <form.Field name="amount">
            {(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel
                    className="text-[13px] font-semibold text-[#263b35]"
                    htmlFor={field.name}
                  >
                    Amount <span className="font-normal">(optional)</span>
                  </FieldLabel>
                  <Input
                    id={field.name}
                    name={field.name}
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="0.01"
                    placeholder={`Leave blank to refund ${formatMoney(refundable, payment.currency)}`}
                    value={field.state.value}
                    onChange={(event) => field.handleChange(event.target.value)}
                    onBlur={field.handleBlur}
                    className={inputClassName}
                  />
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              );
            }}
          </form.Field>

          <form.Field name="reason">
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
                    placeholder="Why is this payment being refunded?"
                    value={field.state.value}
                    onChange={(event) => field.handleChange(event.target.value)}
                    onBlur={field.handleBlur}
                    className={inputClassName}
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
            Keep payment
          </Button>
          <Button
            type="submit"
            variant="destructive"
            disabled={isPending}
            className="rounded-xl px-4"
          >
            {isPending ? (
              <>
                <Spinner /> Refunding…
              </>
            ) : (
              "Refund payment"
            )}
          </Button>
        </div>
      </form>
    </>
  );
}
