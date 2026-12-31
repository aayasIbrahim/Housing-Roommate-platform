import { statusLabel } from "@/components/admin/admin.shared";
import {
  PaymentPurpose,
  PaymentStatus,
  RefundStatus,
} from "@/types/admin.types";
import type { Booking, Payment } from "@/types";

/** Filter options for the payment lists (value = backend `PaymentStatus`). */
export const PAYMENT_STATUS_OPTIONS: {
  value: PaymentStatus;
  label: string;
}[] = Object.values(PaymentStatus).map((status) => ({
  value: status,
  label: statusLabel(status),
}));

/** Labels mirror `purposeLabel` in the backend's payment.utils.ts. */
export const PAYMENT_PURPOSE_LABELS: Record<PaymentPurpose, string> = {
  [PaymentPurpose.BOOKING]: "Booking payment",
  [PaymentPurpose.RENT]: "Rent payment",
  [PaymentPurpose.SECURITY_DEPOSIT]: "Security deposit",
  [PaymentPurpose.PLATFORM_FEE]: "Platform fee",
};

/** Filter options for the payment lists (value = backend `PaymentPurpose`). */
export const PAYMENT_PURPOSE_OPTIONS: {
  value: PaymentPurpose;
  label: string;
}[] = Object.values(PaymentPurpose).map((purpose) => ({
  value: purpose,
  label: PAYMENT_PURPOSE_LABELS[purpose],
}));

/** The payee owner or ADMIN can refund a successful (or partly refunded) payment. */
export function canRefundPayment(payment: Payment): boolean {
  return (
    payment.status === PaymentStatus.SUCCEEDED ||
    payment.status === PaymentStatus.PARTIALLY_REFUNDED
  );
}

/** ADMIN can cancel an unpaid checkout (PENDING/PROCESSING only; audited). */
export function canAdminCancelPayment(payment: Payment): boolean {
  return (
    payment.status === PaymentStatus.PENDING ||
    payment.status === PaymentStatus.PROCESSING
  );
}

/**
 * Amount still refundable: the payment minus refunds that are PENDING or
 * already SUCCEEDED (the backend reserves PENDING refunds the same way).
 */
export function refundableAmount(payment: Payment): number {
  const reserved = payment.refunds
    .filter(
      (refund) =>
        refund.status === RefundStatus.PENDING ||
        refund.status === RefundStatus.SUCCEEDED,
    )
    .reduce((sum, refund) => sum + Number(refund.amount), 0);
  return Math.round((Number(payment.amount) - reserved) * 100) / 100;
}

/** Total already returned to the payer (SUCCEEDED refunds only). */
export function refundedAmount(payment: Payment): number {
  const total = payment.refunds
    .filter((refund) => refund.status === RefundStatus.SUCCEEDED)
    .reduce((sum, refund) => sum + Number(refund.amount), 0);
  return Math.round(total * 100) / 100;
}

/** Purposes a seeker can pay for a booking (amounts are derived server-side). */
export function bookingPayablePurposes(booking: Booking): PaymentPurpose[] {
  const purposes = [
    PaymentPurpose.BOOKING,
    PaymentPurpose.RENT,
    PaymentPurpose.PLATFORM_FEE,
  ];
  if (booking.securityDeposit && Number(booking.securityDeposit) > 0) {
    purposes.splice(2, 0, PaymentPurpose.SECURITY_DEPOSIT);
  }
  return purposes;
}
