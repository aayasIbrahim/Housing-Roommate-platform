import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";

import {
  adminCancelPayment,
  createCheckout,
  createRefund,
  getAdminPayments,
  getMyPayments,
  getPaymentById,
  getReceivedPayments,
} from "@/api";
import type {
  CreatePaymentPayload,
  CreateRefundPayload,
  PaymentListQuery,
} from "@/types";

export const myPaymentsQueryKey = (query?: PaymentListQuery) =>
  ["payments", "my", query ?? {}] as const;

export const receivedPaymentsQueryKey = (query?: PaymentListQuery) =>
  ["payments", "received", query ?? {}] as const;

export const adminPaymentsQueryKey = (query?: PaymentListQuery) =>
  ["payments", "admin-all", query ?? {}] as const;

export const paymentQueryKey = (id: string) =>
  ["payments", "detail", id] as const;

function invalidatePayments(queryClient: QueryClient, id?: string) {
  // One prefix covers the my/received/admin lists and every detail.
  // Notifications are invalidated too: refunds/checkouts notify the other party.
  void queryClient.invalidateQueries({ queryKey: ["payments"] });
  void queryClient.invalidateQueries({ queryKey: ["notifications"] });
  if (id) {
    void queryClient.invalidateQueries({ queryKey: paymentQueryKey(id) });
  }
}

/** GET /payments/my — payments made by the signed-in SEEKER/OWNER. */
export function useMyPayments(query?: PaymentListQuery, enabled = true) {
  return useQuery({
    queryKey: myPaymentsQueryKey(query),
    queryFn: () => getMyPayments(query),
    enabled,
    placeholderData: (previous) => previous,
  });
}

/** GET /payments/received — payments received by the signed-in OWNER. */
export function useReceivedPayments(query?: PaymentListQuery, enabled = true) {
  return useQuery({
    queryKey: receivedPaymentsQueryKey(query),
    queryFn: () => getReceivedPayments(query),
    enabled,
    placeholderData: (previous) => previous,
  });
}

/** GET /payments/admin/all — ADMIN only. */
export function useAdminPayments(query?: PaymentListQuery, enabled = true) {
  return useQuery({
    queryKey: adminPaymentsQueryKey(query),
    queryFn: () => getAdminPayments(query),
    enabled,
    placeholderData: (previous) => previous,
  });
}

/**
 * GET /payments/:id — payer, payee owner, or ADMIN; disabled without an id.
 * With `pollWhilePending`, refetches every 3s while the payment is still
 * PENDING/PROCESSING (used on the Stripe success page, where the webhook
 * that marks the payment SUCCEEDED may land just after the redirect).
 */
export function usePayment(
  id?: string,
  options?: { pollWhilePending?: boolean },
) {
  return useQuery({
    queryKey: paymentQueryKey(id ?? ""),
    queryFn: () => getPaymentById(id as string),
    enabled: Boolean(id),
    refetchInterval: options?.pollWhilePending
      ? (query) => {
          const status = query.state.data?.data.status;
          return status === "PENDING" || status === "PROCESSING" ? 3000 : false;
        }
      : false,
  });
}

/**
 * POST /payments/checkout — creates (or replays the open) Stripe checkout
 * session. The caller redirects the browser to `checkoutUrl` on success.
 */
export function useCreateCheckout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreatePaymentPayload) => createCheckout(payload),
    onSuccess: (data) => invalidatePayments(queryClient, data.data.payment.id),
  });
}

/** POST /payments/:id/refund — the payee owner or ADMIN (full or partial). */
export function useCreateRefund() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: CreateRefundPayload;
    }) => createRefund(id, payload),
    onSuccess: (_data, { id }) => invalidatePayments(queryClient, id),
  });
}

/** POST /payments/:id/admin-cancel — ADMIN cancels an unpaid checkout. */
export function useAdminCancelPayment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminCancelPayment(id),
    onSuccess: (_data, id) => invalidatePayments(queryClient, id),
  });
}
