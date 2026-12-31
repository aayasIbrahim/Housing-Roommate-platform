"use client";

import { CreditCard, RotateCcw, Undo2, XCircle } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import { formatMoney, personName } from "@/components/admin/admin.shared";
import { PaymentCard } from "@/components/modules/payment/payment-card";
import {
  PAYMENT_PURPOSE_OPTIONS,
  PAYMENT_STATUS_OPTIONS,
  canAdminCancelPayment,
  canRefundPayment,
  refundedAmount,
} from "@/components/modules/payment/payment.shared";
import { RefundDialog } from "@/components/modules/payment/refund-dialog";
import { toastError } from "@/components/modules/owner-application/owner-application.shared";
import {
  ClearFiltersButton,
  EmptyState,
  FilterSelect,
  InlineConfirm,
  ListErrorState,
  PageHeader,
  Pagination,
  SearchInput,
} from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import {
  useAdminCancelPayment,
  useAdminPayments,
  useCreateCheckout,
  useDebounce,
  useMyPayments,
  useReceivedPayments,
} from "@/hooks";
import { getApiErrorMessage } from "@/lib/api-error";
import { PaymentPurpose, PaymentStatus } from "@/types/admin.types";
import type { Payment, PaymentListQuery } from "@/types";
import { PaymentsSkeleton } from "./payments-skeleton";

const PAGE_LIMIT = 10;

export type PaymentsListVariant = "my" | "received" | "admin";

const VARIANT_COPY: Record<
  PaymentsListVariant,
  { eyebrow: string; title: string; description: string; empty: string }
> = {
  my: {
    eyebrow: "My payments",
    title: "Payments",
    description:
      "Payments you made for bookings — resume an open checkout or check the status of each one here.",
    empty: "When you pay for a booking, it will show up here.",
  },
  received: {
    eyebrow: "Received payments",
    title: "Received Payments",
    description:
      "Payments tenants made for your properties. Refund a successful payment (fully or partly) when needed.",
    empty: "When a tenant pays for one of your bookings, it will show up here.",
  },
  admin: {
    eyebrow: "All payments",
    title: "Payments",
    description:
      "Every payment on the platform — inspect outcomes, process refunds, or cancel an unpaid checkout.",
    empty: "No payments have been made yet.",
  },
};

function parseStatus(value: string | null): PaymentStatus | undefined {
  return (Object.values(PaymentStatus) as string[]).includes(value ?? "")
    ? (value as PaymentStatus)
    : undefined;
}

function parsePurpose(value: string | null): PaymentPurpose | undefined {
  return (Object.values(PaymentPurpose) as string[]).includes(value ?? "")
    ? (value as PaymentPurpose)
    : undefined;
}

function parsePage(value: string | null): number {
  const page = Number(value);
  return Number.isInteger(page) && page > 0 ? page : 1;
}

/**
 * Payment lists for the seeker (/seeker/payments, payments made), the
 * owner (/owner/payments, payments received) and the admin
 * (/admin/payments, everything). Filters (status, purpose, search,
 * page) live in the URL search params, like the booking lists.
 * Must sit inside a <Suspense> boundary (reads `useSearchParams()`).
 */
export function PaymentsList({ variant }: { variant: PaymentsListVariant }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const status = parseStatus(searchParams.get("status"));
  const purpose = parsePurpose(searchParams.get("purpose"));
  const searchTerm = searchParams.get("searchTerm") ?? "";
  const payerId = searchParams.get("payerId") ?? "";
  const ownerId = searchParams.get("ownerId") ?? "";
  const page = parsePage(searchParams.get("page"));

  const [searchInput, setSearchInput] = useState(searchTerm);
  const [refundPayment, setRefundPayment] = useState<Payment | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [resumingId, setResumingId] = useState<string | null>(null);

  const query: PaymentListQuery = {
    page,
    limit: PAGE_LIMIT,
    sortBy: "createdAt",
    sortOrder: "desc",
    ...(status ? { status } : {}),
    ...(purpose ? { purpose } : {}),
    ...(searchTerm.trim() ? { searchTerm: searchTerm.trim() } : {}),
    ...(variant === "admin" && payerId.trim()
      ? { payerId: payerId.trim() }
      : {}),
    ...(variant === "admin" && ownerId.trim()
      ? { ownerId: ownerId.trim() }
      : {}),
  };

  const myPayments = useMyPayments(query, variant === "my");
  const receivedPayments = useReceivedPayments(query, variant === "received");
  const adminPayments = useAdminPayments(query, variant === "admin");
  const active =
    variant === "my"
      ? myPayments
      : variant === "received"
        ? receivedPayments
        : adminPayments;

  const { mutate: createCheckout } = useCreateCheckout();
  const { mutate: adminCancel, isPending: isCancelling } =
    useAdminCancelPayment();

  const { data, isPending, isError, error, refetch } = active;
  const payments = data?.data ?? [];
  const meta = data?.meta;

  const searchParamsRef = useRef(searchParams);
  searchParamsRef.current = searchParams;

  const updateParams = useCallback(
    (updates: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParamsRef.current.toString());
      for (const [key, value] of Object.entries(updates)) {
        if (value === null || value === "") params.delete(key);
        else params.set(key, value);
      }
      const queryString = params.toString();
      router.replace(queryString ? `${pathname}?${queryString}` : pathname, {
        scroll: false,
      });
    },
    [pathname, router],
  );

  useEffect(() => setSearchInput(searchTerm), [searchTerm]);

  // Debounce the search box into the URL (same pattern as the booking lists).
  const debouncedSearch = useDebounce(searchInput, 400);
  useEffect(() => {
    const trimmed = debouncedSearch.trim();
    if (trimmed !== searchTerm.trim()) {
      updateParams({ searchTerm: trimmed || null, page: "1" });
    }
  }, [debouncedSearch, searchTerm, updateParams]);

  const hasActiveFilters = Boolean(
    status || purpose || searchTerm.trim() || payerId || ownerId,
  );

  function clearFilters() {
    setSearchInput("");
    updateParams({
      status: null,
      purpose: null,
      searchTerm: null,
      payerId: null,
      ownerId: null,
      page: "1",
    });
  }

  /** Resume an open (PENDING/PROCESSING) checkout: the backend replays its Stripe URL. */
  function resumePayment(payment: Payment) {
    if (!payment.bookingId) return;
    setResumingId(payment.id);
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
          setResumingId(null);
          const { checkoutUrl } = response.data;
          if (checkoutUrl) {
            window.location.href = checkoutUrl;
          } else {
            toast.add({
              title: "Checkout no longer open",
              description:
                "This payment cannot be resumed. Check its status here.",
              type: "info",
            });
          }
        },
        onError: (err) => {
          setResumingId(null);
          toastError(err, "Failed to resume this payment.");
        },
      },
    );
  }

  /** Admin: cancel an unpaid checkout (PENDING/PROCESSING only, audited). */
  function confirmAdminCancel(payment: Payment) {
    adminCancel(payment.id, {
      onSuccess: () => {
        toast.add({
          title: "Payment cancelled",
          description: "The unpaid checkout has been cancelled.",
          type: "success",
        });
        setCancellingId(null);
      },
      onError: (err) => {
        setCancellingId(null);
        toastError(err, "Failed to cancel this payment.");
      },
    });
  }

  const copy = VARIANT_COPY[variant];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={copy.eyebrow}
        title={copy.title}
        description={copy.description}
      />

      <div className="grid gap-3 sm:grid-cols-[1fr_190px_190px]">
        <SearchInput
          value={searchInput}
          onChange={setSearchInput}
          placeholder="Search payer, owner, property or Stripe id…"
          ariaLabel="Search payments"
        />
        <FilterSelect
          value={status ?? ""}
          onChange={(value) =>
            updateParams({ status: value || null, page: "1" })
          }
          ariaLabel="Filter by status"
        >
          <option value="">All statuses</option>
          {PAYMENT_STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </FilterSelect>
        <FilterSelect
          value={purpose ?? ""}
          onChange={(value) =>
            updateParams({ purpose: value || null, page: "1" })
          }
          ariaLabel="Filter by purpose"
        >
          <option value="">All purposes</option>
          {PAYMENT_PURPOSE_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </FilterSelect>
      </div>

      {variant === "admin" && (
        <div className="grid gap-3 sm:grid-cols-2">
          <Input
            value={payerId}
            onChange={(event) =>
              updateParams({ payerId: event.target.value || null, page: "1" })
            }
            placeholder="Filter by payer ID (uuid)…"
            aria-label="Filter by payer ID"
            className="rounded-xl border-[#dce5df] bg-white px-3.5 shadow-sm shadow-[#153b2f]/[0.03]"
          />
          <Input
            value={ownerId}
            onChange={(event) =>
              updateParams({ ownerId: event.target.value || null, page: "1" })
            }
            placeholder="Filter by owner ID (uuid)…"
            aria-label="Filter by owner ID"
            className="rounded-xl border-[#dce5df] bg-white px-3.5 shadow-sm shadow-[#153b2f]/[0.03]"
          />
        </div>
      )}

      {hasActiveFilters && <ClearFiltersButton onClick={clearFilters} />}

      {isPending ? (
        <PaymentsSkeleton />
      ) : isError ? (
        <ListErrorState
          title="Failed to load payments"
          message={getApiErrorMessage(error, "Failed to load payments.")}
          onRetry={() => void refetch()}
        />
      ) : payments.length === 0 ? (
        <EmptyState
          title={
            hasActiveFilters
              ? "No payments match these filters."
              : "No payments yet."
          }
          description={hasActiveFilters ? undefined : copy.empty}
          action={
            hasActiveFilters ? (
              <Button
                type="button"
                variant="outline"
                onClick={clearFilters}
                className="mt-4 rounded-xl px-4"
              >
                <RotateCcw aria-hidden="true" className="size-4" />
                Clear filters
              </Button>
            ) : undefined
          }
        />
      ) : (
        <>
          <ul className="space-y-3">
            {payments.map((payment) => {
              const refunded = refundedAmount(payment);
              const showAdminCancel =
                variant === "admin" && canAdminCancelPayment(payment);
              return (
                <PaymentCard
                  key={payment.id}
                  payment={payment}
                  meta={
                    <span className="mt-1 block truncate text-xs text-muted-foreground">
                      {variant === "received"
                        ? `From ${personName(payment.payer) || payment.payer.email}${payment.payer.email ? ` · ${payment.payer.email}` : ""}`
                        : variant === "admin"
                          ? `${personName(payment.payer) || payment.payer.email} → ${personName(payment.owner) || payment.owner.email}`
                          : `To ${personName(payment.owner) || payment.owner.email}${payment.owner.email ? ` · ${payment.owner.email}` : ""}`}
                      {Number(payment.platformFee) > 0
                        ? ` · Platform fee ${formatMoney(payment.platformFee, payment.currency)}`
                        : ""}
                      {refunded > 0
                        ? ` · Refunded ${formatMoney(refunded, payment.currency)}`
                        : ""}
                      {payment.status === PaymentStatus.FAILED &&
                      payment.failureMessage
                        ? ` · Failed: ${payment.failureMessage}`
                        : ""}
                    </span>
                  }
                >
                  {showAdminCancel && cancellingId === payment.id ? (
                    <InlineConfirm
                      message="Cancel this unpaid checkout?"
                      confirmLabel="Cancel payment"
                      busy={isCancelling}
                      onConfirm={() => confirmAdminCancel(payment)}
                      onCancel={() => setCancellingId(null)}
                    />
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {variant === "my" &&
                        canAdminCancelPayment(payment) &&
                        payment.bookingId && (
                          <Button
                            type="button"
                            size="sm"
                            disabled={resumingId === payment.id}
                            onClick={() => resumePayment(payment)}
                            className="rounded-lg px-3"
                          >
                            <CreditCard aria-hidden="true" className="size-4" />
                            {resumingId === payment.id
                              ? "Resuming…"
                              : "Pay now"}
                          </Button>
                        )}
                      {variant !== "my" && canRefundPayment(payment) && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setRefundPayment(payment)}
                          className="rounded-lg px-3 text-red-600 hover:text-red-700"
                        >
                          <Undo2 aria-hidden="true" className="size-4" />
                          Refund
                        </Button>
                      )}
                      {showAdminCancel && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setCancellingId(payment.id)}
                          className="rounded-lg px-3 text-red-600 hover:text-red-700"
                        >
                          <XCircle aria-hidden="true" className="size-4" />
                          Cancel checkout
                        </Button>
                      )}
                    </div>
                  )}
                </PaymentCard>
              );
            })}
          </ul>

          {meta && (
            <Pagination
              page={meta.page}
              totalPages={meta.totalPages}
              total={meta.total}
              onPageChange={(nextPage) =>
                updateParams({ page: String(nextPage) })
              }
            />
          )}
        </>
      )}

      <RefundDialog
        payment={refundPayment}
        onClose={() => setRefundPayment(null)}
      />
    </div>
  );
}
