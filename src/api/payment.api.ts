import apiClient from "@/lib/apiClient";
import type {
  ApiResponse,
  CheckoutResult,
  CreatePaymentPayload,
  CreateRefundPayload,
  Payment,
  PaymentListQuery,
  Refund,
} from "@/types";

// Every function mirrors a route in the backend's
// src/app/module/payment/payment.route.ts (mounted at /api/v1/payments).
// The Stripe webhook is backend-only (raw body in app.ts) — the browser
// only ever talks to these routes plus the hosted checkout page.

function toQuery(query?: PaymentListQuery) {
  if (!query) return undefined;
  return Object.fromEntries(
    Object.entries(query)
      .filter(([, value]) => value !== undefined && value !== "")
      .map(([key, value]) => [
        key,
        typeof value === "number" ? String(value) : value,
      ]),
  );
}

/**
 * POST /payments/checkout — SEEKER/OWNER starts a Stripe checkout for
 * their approved booking (or a standalone platform fee). Returns the
 * payment plus the hosted `checkoutUrl` to redirect the browser to.
 */
export function createCheckout(payload: CreatePaymentPayload) {
  return apiClient<ApiResponse<CheckoutResult>>("/payments/checkout", {
    method: "POST",
    body: payload,
  });
}

/** GET /payments/my — payments made by the signed-in payer (?status=&purpose=&page=). */
export function getMyPayments(query?: PaymentListQuery) {
  return apiClient<ApiResponse<Payment[]>>("/payments/my", {
    query: toQuery(query),
  });
}

/** GET /payments/received — payments received by the signed-in OWNER. */
export function getReceivedPayments(query?: PaymentListQuery) {
  return apiClient<ApiResponse<Payment[]>>("/payments/received", {
    query: toQuery(query),
  });
}

/** GET /payments/admin/all — ADMIN only (?status=&purpose=&payerId=&ownerId=&page=). */
export function getAdminPayments(query?: PaymentListQuery) {
  return apiClient<ApiResponse<Payment[]>>("/payments/admin/all", {
    query: toQuery(query),
  });
}

/** GET /payments/:id — payer, payee owner, or ADMIN. */
export function getPaymentById(id: string) {
  return apiClient<ApiResponse<Payment>>(`/payments/${id}`);
}

/** POST /payments/:id/refund — the payee owner or ADMIN refunds (full or partial). */
export function createRefund(id: string, payload: CreateRefundPayload) {
  return apiClient<ApiResponse<Refund>>(`/payments/${id}/refund`, {
    method: "POST",
    body: payload,
  });
}

/** POST /payments/:id/admin-cancel — ADMIN cancels an unpaid checkout (audited). */
export function adminCancelPayment(id: string) {
  return apiClient<ApiResponse<Payment>>(`/payments/${id}/admin-cancel`, {
    method: "POST",
    body: {},
  });
}
