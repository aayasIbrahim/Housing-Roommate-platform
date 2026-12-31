import type {
  BookingStatus,
  DecimalValue,
  ListingStatus,
  PaymentPurpose,
  PaymentStatus,
  RefundStatus,
} from "@/types/admin.types";
import type { PropertyImage } from "@/types/property.types";
import type { Role } from "@/types/user.types";

// Payment shapes mirror the backend's
// src/app/module/payment/* module (mounted at /api/v1/payments),
// paymentInclude in payment.utils.ts and prisma/schema/marketplace.prisma.
// `PaymentStatus`/`PaymentPurpose`/`RefundStatus` live in admin.types.ts
// (needed for the admin overview first). Prisma Decimal fields serialize
// as strings in JSON.

/** Mirrors `PaymentProvider` in prisma/schema/enums.prisma. */
export enum PaymentProvider {
  STRIPE = "STRIPE",
}

/** Person summary included by the backend (`paymentUserSelect`). */
export interface PaymentPerson {
  id: string;
  email: string;
  firstName: string;
  lastName: string | null;
  imageUrl: string | null;
  role: Role;
}

/** Property summary inside a payment's booking (`paymentInclude.booking.property`). */
export interface PaymentPropertySummary {
  id: string;
  title: string;
  city: string;
  status: ListingStatus;
  images: PropertyImage[];
}

/** Booking summary included by the backend (`paymentInclude.booking`). */
export interface PaymentBookingSummary {
  id: string;
  status: BookingStatus;
  moveInDate: string;
  moveOutDate: string | null;
  rentAmount: DecimalValue;
  securityDeposit: DecimalValue | null;
  currency: string;
  property: PaymentPropertySummary;
}

/** One refund row as returned by POST /payments/:id/refund and payment detail. */
export interface Refund {
  id: string;
  paymentId: string;
  status: RefundStatus;
  amount: DecimalValue;
  reason: string | null;
  stripeRefundId: string | null;
  failureReason: string | null;
  processedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

/** One payment row as returned by every payment list/detail endpoint. */
export interface Payment {
  id: string;
  bookingId: string | null;
  payerId: string;
  ownerId: string;
  provider: PaymentProvider;
  purpose: PaymentPurpose;
  status: PaymentStatus;
  amount: DecimalValue;
  platformFee: DecimalValue;
  currency: string;
  stripePaymentIntentId: string | null;
  stripeCheckoutSessionId: string | null;
  stripeTransferId: string | null;
  idempotencyKey: string | null;
  failureCode: string | null;
  failureMessage: string | null;
  /** Free-form snapshot written at creation (purpose, platform fee %, bookingId). */
  metadata: unknown;
  paidAt: string | null;
  createdAt: string;
  updatedAt: string;
  payer: PaymentPerson;
  owner: PaymentPerson;
  booking: PaymentBookingSummary | null;
  refunds: Refund[];
}

/**
 * POST /payments/checkout result: the payment plus the Stripe hosted
 * checkout URL to redirect to (`null` when an existing payment is
 * replayed and its checkout is no longer open).
 */
export interface CheckoutResult {
  payment: Payment;
  checkoutUrl: string | null;
  sessionId: string | null;
}

/** Mirrors `paginatePayments` sort fields in the backend's payment.utils.ts. */
export type PaymentSortBy = "createdAt" | "updatedAt" | "amount" | "paidAt";

/**
 * Query params shared by GET /payments/my, /payments/received and
 * /payments/admin/all (backend `buildPaymentWhere`). `payerId`/`ownerId`
 * are only honoured on the admin list.
 */
export interface PaymentListQuery {
  page?: number;
  limit?: number;
  sortBy?: PaymentSortBy;
  sortOrder?: "asc" | "desc";
  status?: PaymentStatus;
  purpose?: PaymentPurpose;
  bookingId?: string;
  currency?: string;
  amountMin?: number;
  amountMax?: number;
  /** ISO dates bounding the creation window. */
  createdFrom?: string;
  createdTo?: string;
  /** Matches payer/owner name or email, property title/city, or Stripe ids. */
  searchTerm?: string;
  /** Admin list only. */
  payerId?: string;
  /** Admin list only. */
  ownerId?: string;
}

// Payload types inferred from the Zod schemas in
// "@/validations/payment.validation" (which mirror the backend's
// payment.validation.ts), re-exported the same way booking payloads are.
export type {
  CheckoutFormValues,
  CreatePaymentPayload,
  CreateRefundPayload,
  RefundFormValues,
} from "@/validations/payment.validation";
