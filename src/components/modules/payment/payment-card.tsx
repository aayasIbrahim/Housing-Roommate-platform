import { Building2, CreditCard } from "lucide-react";
import type { ReactNode } from "react";

import { AdminStatusBadge } from "@/components/admin/admin-status-badge";
import { formatDateTime, formatMoney } from "@/components/admin/admin.shared";
import { PAYMENT_PURPOSE_LABELS } from "@/components/modules/payment/payment.shared";
import type { Payment } from "@/types";

/** Cover photo: the flagged primary image, else the first one. */
function paymentCoverImage(payment: Payment) {
  const images = payment.booking?.property.images ?? [];
  return images.find((image) => image.isPrimary) ?? images[0];
}

/**
 * One payment row (property thumb + amount + status) shared by the
 * seeker (my), owner (received) and admin payment lists. Callers supply
 * the people line (`meta`) and their role-specific actions as children.
 */
export function PaymentCard({
  payment,
  meta,
  children,
}: {
  payment: Payment;
  /** Extra line under the facts (payer/owner names, failure reason, …). */
  meta?: ReactNode;
  /** Action buttons rendered on the right. */
  children?: ReactNode;
}) {
  const cover = paymentCoverImage(payment);
  const propertyTitle = payment.booking?.property.title;

  return (
    <li className="flex flex-wrap items-center gap-4 rounded-2xl border border-[#dce5df] bg-white p-4 shadow-sm shadow-[#153b2f]/5">
      <span className="relative block size-16 shrink-0 overflow-hidden rounded-xl bg-[#e6f2ed]">
        {cover ? (
          // eslint-disable-next-line @next/next/no-img-element -- remote Cloudinary URLs, same as the property cards
          <img
            src={cover.url}
            alt={cover.altText ?? propertyTitle ?? "Payment"}
            className="size-full object-cover"
            loading="lazy"
          />
        ) : (
          <span className="flex size-full items-center justify-center text-[#9db8ab]">
            <CreditCard aria-hidden="true" className="size-6" />
          </span>
        )}
      </span>

      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-2">
          <span className="truncate text-sm font-semibold text-[#172a25]">
            {propertyTitle
              ? `${propertyTitle} · ${PAYMENT_PURPOSE_LABELS[payment.purpose]}`
              : PAYMENT_PURPOSE_LABELS[payment.purpose]}
          </span>
          <AdminStatusBadge status={payment.status} />
        </span>
        <span className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <span className="font-semibold text-[#263b35]">
            {formatMoney(payment.amount, payment.currency)}
          </span>
          <span>
            {payment.paidAt
              ? `Paid ${formatDateTime(payment.paidAt)}`
              : `Created ${formatDateTime(payment.createdAt)}`}
          </span>
          {payment.booking?.property.city ? (
            <span className="inline-flex items-center gap-1">
              <Building2 aria-hidden="true" className="size-3.5" />
              {payment.booking.property.city}
            </span>
          ) : null}
        </span>
        {meta}
      </span>

      {children}
    </li>
  );
}
