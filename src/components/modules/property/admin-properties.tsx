"use client";

import { Eye, RotateCcw } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";

import { QueryErrorBoundary } from "@/components/shared/query-error-boundary";
import { PropertyDetailView } from "@/components/modules/property/property-detail-view";
import { PropertyStatusBadge } from "@/components/modules/property/property-status-badge";
import {
  formatRentAmount,
  LISTING_STATUS_LABELS,
} from "@/components/modules/property/property.shared";
import {
  selectClassName,
  textareaClassName,
  toastError,
} from "@/components/modules/owner-application/owner-application.shared";
import {
  ClearFiltersButton,
  EmptyState,
  FilterSelect,
  ListErrorState,
  PageHeader,
  Pagination,
  SearchInput,
} from "@/components/shared";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldLabel } from "@/components/ui/field";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import {
  useDebounce,
  useReviewProperty,
  useSuspenseAdminProperties,
} from "@/hooks";
import { getApiErrorMessage } from "@/lib/api-error";
import { ListingStatus } from "@/types/admin.types";
import type { Property, PropertyListQuery } from "@/types";
import { reviewPropertySchema } from "@/validations/property.validation";

const PAGE_LIMIT = 10;

const SORT_OPTIONS: { value: string; label: string }[] = [
  { value: "createdAt:desc", label: "Newest first" },
  { value: "createdAt:asc", label: "Oldest first" },
  { value: "rentAmount:asc", label: "Rent: low to high" },
  { value: "rentAmount:desc", label: "Rent: high to low" },
];

function parsePage(value: string | null): number {
  const page = Number(value);
  return Number.isInteger(page) && page > 0 ? page : 1;
}

function parseStatus(value: string | null): ListingStatus | undefined {
  // Default landing is the review queue; ?status=all lifts the filter.
  if (value === null) return ListingStatus.PENDING_REVIEW;
  if (value === "all") return undefined;
  return (Object.values(ListingStatus) as string[]).includes(value)
    ? (value as ListingStatus)
    : ListingStatus.PENDING_REVIEW;
}

function parseSort(value: string | null): {
  sortBy: "createdAt" | "rentAmount";
  sortOrder: "asc" | "desc";
} {
  const [sortBy, sortOrder] = (value ?? "").split(":");
  return {
    sortBy: sortBy === "rentAmount" ? "rentAmount" : "createdAt",
    sortOrder: sortOrder === "asc" ? "asc" : "desc",
  };
}

/**
 * Admin properties (/admin/properties): the review queue lands first
 * (status defaults to PENDING_REVIEW in the URL), with search/sort/page
 * alongside. Opening a listing shows the full detail plus, while it is
 * pending, the publish/reject decision. Must sit inside a <Suspense>
 * boundary (reads `useSearchParams()`).
 */
export function AdminProperties() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const status = parseStatus(searchParams.get("status"));
  const searchTerm = searchParams.get("searchTerm") ?? "";
  const page = parsePage(searchParams.get("page"));
  const { sortBy, sortOrder } = parseSort(searchParams.get("sort"));

  const [searchInput, setSearchInput] = useState(searchTerm);
  const [selected, setSelected] = useState<Property | null>(null);

  const query: PropertyListQuery = {
    page,
    limit: PAGE_LIMIT,
    sortBy,
    sortOrder,
    ...(status ? { status } : {}),
    ...(searchTerm.trim() ? { searchTerm: searchTerm.trim() } : {}),
  };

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

  const debouncedSearch = useDebounce(searchInput, 400);
  useEffect(() => {
    const trimmed = debouncedSearch.trim();
    if (trimmed !== searchTerm.trim()) {
      updateParams({ searchTerm: trimmed || null, page: "1" });
    }
  }, [debouncedSearch, searchTerm, updateParams]);

  const hasActiveFilters = Boolean(status || searchTerm.trim());

  function clearFilters() {
    setSearchInput("");
    updateParams({ status: "all", searchTerm: null, page: "1" });
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Management"
        title="Properties"
        description="The review queue first — open a pending listing to publish it or send it back with a reason."
      />

      <div className="grid gap-3 sm:grid-cols-[1fr_200px_190px]">
        <SearchInput
          value={searchInput}
          onChange={setSearchInput}
          placeholder="Search title, area or owner…"
          ariaLabel="Search properties"
        />
        <FilterSelect
          value={status ?? "all"}
          onChange={(value) => updateParams({ status: value, page: "1" })}
          ariaLabel="Filter by status"
        >
          <option value="all">All statuses</option>
          {Object.values(ListingStatus).map((value) => (
            <option key={value} value={value}>
              {LISTING_STATUS_LABELS[value]}
            </option>
          ))}
        </FilterSelect>
        <FilterSelect
          value={`${sortBy}:${sortOrder}`}
          onChange={(value) => updateParams({ sort: value, page: "1" })}
          ariaLabel="Sort properties"
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </FilterSelect>
      </div>

      {hasActiveFilters && <ClearFiltersButton onClick={clearFilters} />}

      <QueryErrorBoundary
        fallback={(error, reset) => (
          <ListErrorState
            title="Failed to load properties"
            message={getApiErrorMessage(error, "Failed to load properties.")}
            onRetry={reset}
          />
        )}
      >
        <Suspense fallback={<AdminPropertiesTableSkeleton />}>
          <AdminPropertiesTable
            query={query}
            onSelect={setSelected}
            onPageChange={(nextPage) =>
              updateParams({ page: String(nextPage) })
            }
            onClearFilters={clearFilters}
          />
        </Suspense>
      </QueryErrorBoundary>

      <Dialog
        open={Boolean(selected)}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-2xl sm:max-w-3xl">
          {selected && (
            <AdminPropertyDetail
              key={selected.id}
              property={selected}
              onDone={() => setSelected(null)}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function AdminPropertiesTable({
  query,
  onSelect,
  onPageChange,
  onClearFilters,
}: {
  query: PropertyListQuery;
  onSelect: (property: Property) => void;
  onPageChange: (page: number) => void;
  onClearFilters: () => void;
}) {
  const { data } = useSuspenseAdminProperties(query);
  const properties = data.data;
  const meta = data.meta;

  if (properties.length === 0) {
    return (
      <EmptyState
        title="No properties match these filters."
        action={
          <Button
            type="button"
            variant="outline"
            onClick={onClearFilters}
            className="mt-4 rounded-xl px-4"
          >
            <RotateCcw aria-hidden="true" className="size-4" />
            Clear filters
          </Button>
        }
      />
    );
  }

  return (
    <>
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {meta ? `${meta.total} propert${meta.total === 1 ? "y" : "ies"}` : ""}
      </p>
      <ul className="space-y-3">
        {properties.map((property) => {
          const cover =
            property.images.find((image) => image.isPrimary) ??
            property.images[0];
          const ownerName = [property.owner.firstName, property.owner.lastName]
            .filter(Boolean)
            .join(" ");
          return (
            <li
              key={property.id}
              className="flex flex-wrap items-center gap-4 rounded-2xl border border-[#dce5df] bg-white p-4 shadow-sm shadow-[#153b2f]/5"
            >
              {cover ? (
                // eslint-disable-next-line @next/next/no-img-element -- remote Cloudinary URLs
                <img
                  src={cover.url}
                  alt=""
                  className="h-16 w-24 shrink-0 rounded-xl object-cover"
                  loading="lazy"
                />
              ) : (
                <span className="flex h-16 w-24 shrink-0 items-center justify-center rounded-xl bg-[#e6f2ed] text-xs text-muted-foreground">
                  No photo
                </span>
              )}
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-[#172a25]">
                  {property.title}
                </span>
                <span className="block truncate text-xs text-muted-foreground">
                  {property.city} ·{" "}
                  {formatRentAmount(property.rentAmount, property.currency)} ·
                  by {ownerName || property.owner.email}
                </span>
              </span>
              <PropertyStatusBadge status={property.status} />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onSelect(property)}
                className="rounded-lg px-3"
              >
                <Eye aria-hidden="true" className="size-4" />
                View
              </Button>
            </li>
          );
        })}
      </ul>

      {meta && (
        <Pagination
          page={meta.page}
          totalPages={meta.totalPages}
          total={meta.total}
          onPageChange={onPageChange}
        />
      )}
    </>
  );
}

function AdminPropertyDetail({
  property,
  onDone,
}: {
  property: Property;
  onDone: () => void;
}) {
  const { mutate: review, isPending: isReviewing } = useReviewProperty();
  const [decision, setDecision] = useState<
    ListingStatus.PUBLISHED | ListingStatus.REJECTED
  >(ListingStatus.PUBLISHED);
  const [rejectionReason, setRejectionReason] = useState("");
  const [reviewError, setReviewError] = useState<string | null>(null);

  const isPendingReview = property.status === ListingStatus.PENDING_REVIEW;

  function handleReview() {
    const parsed = reviewPropertySchema.safeParse({
      status: decision,
      rejectionReason,
    });
    if (!parsed.success) {
      setReviewError(
        parsed.error.issues.find((issue) => issue.path[0] === "rejectionReason")
          ?.message ??
          parsed.error.issues[0]?.message ??
          "Check the review decision.",
      );
      return;
    }
    setReviewError(null);
    review(
      { id: property.id, payload: parsed.data },
      {
        onSuccess: (response) => {
          toast.add({
            title: "Review submitted",
            description: response.message,
            type: "success",
          });
          onDone();
        },
        onError: (err) =>
          toastError(err, "Failed to submit the review.", "Review failed"),
      },
    );
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle className="normal-case tracking-normal">
          Property review
        </DialogTitle>
        <DialogDescription>
          {property.title} · {property.city} ·{" "}
          {formatRentAmount(property.rentAmount, property.currency)}
        </DialogDescription>
      </DialogHeader>

      <PropertyDetailView property={property} />

      {isPendingReview && (
        <div className="space-y-4 border-t border-[#eef3f0] pt-5">
          <h3 className="text-xs font-semibold tracking-widest text-[#7c8c85] uppercase">
            Review decision
          </h3>
          <Field>
            <FieldLabel htmlFor="review-decision">Decision</FieldLabel>
            <select
              id="review-decision"
              value={decision}
              onChange={(e) => {
                setDecision(
                  e.target.value as
                    | ListingStatus.PUBLISHED
                    | ListingStatus.REJECTED,
                );
                setReviewError(null);
              }}
              aria-label="Review decision"
              className={selectClassName}
            >
              <option value={ListingStatus.PUBLISHED}>
                Approve — publish listing
              </option>
              <option value={ListingStatus.REJECTED}>Reject listing</option>
            </select>
          </Field>
          {decision === ListingStatus.REJECTED && (
            <Field>
              <FieldLabel htmlFor="rejection-reason">
                Rejection reason (required)
              </FieldLabel>
              <Textarea
                id="rejection-reason"
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                maxLength={2000}
                rows={3}
                placeholder="Explain why this listing is being rejected…"
                className={textareaClassName}
              />
            </Field>
          )}
          {reviewError && <p className="text-sm text-red-600">{reviewError}</p>}
          <Button
            type="button"
            disabled={isReviewing}
            onClick={handleReview}
            className="h-12 w-full rounded-xl bg-[#176b5b] px-5 text-sm font-semibold text-white hover:bg-[#12594c]"
          >
            {isReviewing ? <Spinner /> : null}
            {decision === ListingStatus.PUBLISHED
              ? "Publish listing"
              : "Reject listing"}
          </Button>
        </div>
      )}
    </>
  );
}

function AdminPropertiesTableSkeleton() {
  return (
    <div className="space-y-3" aria-busy="true">
      <span className="sr-only">Loading properties…</span>
      {["a", "b", "c", "d", "e"].map((key) => (
        <Skeleton key={key} className="h-[96px] rounded-2xl" />
      ))}
    </div>
  );
}

/** Page-level fallback while `useSearchParams` resolves (see page.tsx). */
export function AdminPropertiesSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true">
      <span className="sr-only">Loading properties…</span>
      <div className="space-y-3">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-9 w-40" />
        <Skeleton className="h-5 w-96 max-w-full" />
      </div>
      <Skeleton className="h-12 rounded-xl" />
      <AdminPropertiesTableSkeleton />
    </div>
  );
}
