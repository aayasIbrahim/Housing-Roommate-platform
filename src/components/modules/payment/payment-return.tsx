"use client";

import {
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Loader2,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { ReactNode } from "react";

import { formatMoney } from "@/components/admin/admin.shared";
import { PAYMENT_PURPOSE_LABELS } from "@/components/modules/payment/payment.shared";
import { toastError } from "@/components/modules/owner-application/owner-application.shared";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useCreateCheckout, useGetMe, usePayment } from "@/hooks";
import { PaymentStatus } from "@/types/admin.types";
import { Role } from "@/types/user.types";
import type { Payment } from "@/types";

/** Where each role lands for "view payments" links from the return pages. */
function paymentsPath(role: Role | undefined): string {
  switch (role) {
    case Role.OWNER:
      return "/owner/payments";
    case Role.ADMIN:
      return "/admin/payments";
    default:
      return "/seeker/payments";
  }
}

/** Resume an open checkout (backend replays the Stripe URL for PENDING payments). */
function useResumePayment() {
  const { mutate: createCheckout, isPending } = useCreateCheckout();

  return {
    isPending,
    resume: (payment: Payment) => {
      if (!payment.bookingId) return;
      createCheckout(
        {
          purpose: payment.purpose,
          bookingId: payment.bookingId,
          idempotencyKey:
            typeof crypto !== "undefined" && "randomUUID" in crypto
              ? crypto.randomUUID()
              : `resume-${payment.id}-${Date.now()}`,
        },
        {
          onSuccess: (response) => {
            const { checkoutUrl } = response.data;
            if (checkoutUrl) {
              window.location.href = checkoutUrl;
            } else {
              toastError(
                new Error("This checkout is no longer open."),
                "This checkout is no longer open. Please try again from your payments page.",
              );
            }
          },
          onError: (err) => toastError(err, "Failed to restart this payment."),
        },
      );
    },
  };
}

function ReturnShell({
  icon,
  title,
  children,
}: {
  icon: ReactNode;
  title: string;
  children: ReactNode;
}) {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 items-center px-4 py-16">
      <div className="w-full rounded-3xl border border-[#dce5df] bg-white p-8 text-center shadow-sm shadow-[#153b2f]/5">
        <div className="mb-4 flex justify-center">{icon}</div>
        <h1 className="text-xl font-semibold text-[#172a25]">{title}</h1>
        <div className="mt-3 space-y-4 text-sm text-muted-foreground">
          {children}
        </div>
      </div>
    </main>
  );
}

function paymentSummary(payment: Payment): ReactNode {
  return (
    <p>
      <span className="font-semibold text-[#263b35]">
        {formatMoney(payment.amount, payment.currency)}
      </span>{" "}
      · {PAYMENT_PURPOSE_LABELS[payment.purpose]}
      {payment.booking?.property.title
        ? ` · ${payment.booking.property.title}`
        : ""}
    </p>
  );
}

/**
 * Stripe success landing (/payment/success?session_id=&payment_id=).
 * The webhook that marks the payment SUCCEEDED can land just after the
 * redirect, so a still-pending payment polls until it settles.
 */
export function PaymentSuccess() {
  const searchParams = useSearchParams();
  const paymentId = searchParams.get("payment_id") ?? undefined;
  const { data: me } = useGetMe();
  const { data, isPending, isError, refetch } = usePayment(paymentId, {
    pollWhilePending: true,
  });
  const payment = data?.data;
  const paymentsHref = paymentsPath(me?.data.role);

  if (!paymentId || isError) {
    // No payment id to look up (or it failed to load): Stripe already
    // confirmed the session, so show the generic success state.
    return (
      <ReturnShell
        icon={
          <CheckCircle2
            aria-hidden="true"
            className="size-14 text-emerald-600"
          />
        }
        title="Payment successful"
      >
        <p>
          Your payment went through. It will appear in your payments list
          shortly.
        </p>
        <Button
          className="rounded-xl px-4"
          render={<Link href={paymentsHref} />}
        >
          View my payments
          <ArrowRight aria-hidden="true" className="size-4" />
        </Button>
      </ReturnShell>
    );
  }

  if (payment) {
    if (
      payment.status === PaymentStatus.PENDING ||
      payment.status === PaymentStatus.PROCESSING
    ) {
      return (
        <ReturnShell
          icon={
            <Loader2
              aria-hidden="true"
              className="size-14 animate-spin text-[#38836d]"
            />
          }
          title="Confirming your payment…"
        >
          {paymentSummary(payment)}
          <p>
            Stripe has received your payment and we're confirming it — this page
            updates automatically.
          </p>
          <Button
            variant="outline"
            className="rounded-xl px-4"
            onClick={() => void refetch()}
          >
            Refresh status
          </Button>
        </ReturnShell>
      );
    }

    if (
      payment.status === PaymentStatus.FAILED ||
      payment.status === PaymentStatus.CANCELLED
    ) {
      return (
        <ReturnShell
          icon={<XCircle aria-hidden="true" className="size-14 text-red-500" />}
          title="Payment didn't complete"
        >
          {paymentSummary(payment)}
          <p>
            {payment.failureMessage ??
              "This payment was not completed. You can try paying again from your bookings."}
          </p>
          <Button
            className="rounded-xl px-4"
            render={<Link href={paymentsHref} />}
          >
            View my payments
            <ArrowRight aria-hidden="true" className="size-4" />
          </Button>
        </ReturnShell>
      );
    }
  }

  return (
    <ReturnShell
      icon={
        <CheckCircle2 aria-hidden="true" className="size-14 text-emerald-600" />
      }
      title="Payment successful"
    >
      {payment ? paymentSummary(payment) : null}
      <p>
        {isPending
          ? "We're confirming your payment…"
          : "Thank you! Your payment has been confirmed and the owner has been notified."}
      </p>
      <Button className="rounded-xl px-4" render={<Link href={paymentsHref} />}>
        View my payments
        <ArrowRight aria-hidden="true" className="size-4" />
      </Button>
    </ReturnShell>
  );
}

/**
 * Stripe cancel landing (/payment/cancel?payment_id=). The payment stays
 * PENDING server-side, so an open checkout can be resumed from here or
 * from the payments page.
 */
export function PaymentCancel() {
  const searchParams = useSearchParams();
  const paymentId = searchParams.get("payment_id") ?? undefined;
  const { data: me } = useGetMe();
  const { data, isPending } = usePayment(paymentId);
  const { resume, isPending: isResuming } = useResumePayment();
  const payment = data?.data;
  const paymentsHref = paymentsPath(me?.data.role);
  const canResume =
    payment &&
    (payment.status === PaymentStatus.PENDING ||
      payment.status === PaymentStatus.PROCESSING) &&
    payment.bookingId;

  return (
    <ReturnShell
      icon={<XCircle aria-hidden="true" className="size-14 text-amber-500" />}
      title="Payment cancelled"
    >
      {payment ? paymentSummary(payment) : null}
      <p>
        You cancelled the checkout — no money was taken. The payment is still
        open and can be completed later from your payments page.
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        {canResume ? (
          <Button
            className="rounded-xl px-4"
            disabled={isResuming}
            onClick={() => resume(payment)}
          >
            {isResuming ? (
              <Spinner />
            ) : (
              <CreditCard aria-hidden="true" className="size-4" />
            )}
            {isResuming ? "Restarting payment…" : "Pay again"}
          </Button>
        ) : null}
        <Button
          variant="outline"
          className="rounded-xl px-4"
          render={<Link href={paymentsHref} />}
        >
          View my payments
          <ArrowRight aria-hidden="true" className="size-4" />
        </Button>
      </div>
      {isPending && paymentId ? (
        <p className="text-xs">Loading payment details…</p>
      ) : null}
    </ReturnShell>
  );
}
