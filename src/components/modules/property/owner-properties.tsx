"use client";

import {
  Archive,
  Pencil,
  Play,
  Plus,
  Pause,
  RotateCcw,
  Send,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import { PropertyCard } from "@/components/modules/property/property-card";
import { PropertyStatusBadge } from "@/components/modules/property/property-status-badge";
import {
  EDITABLE_LISTING_STATUSES,
  LISTING_STATUS_LABELS,
} from "@/components/modules/property/property.shared";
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
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import {
  useArchiveProperty,
  useDebounce,
  useDeleteProperty,
  useMyProperties,
  usePauseProperty,
  useResumeProperty,
  useSubmitPropertyForReview,
} from "@/hooks";
import { getApiErrorMessage } from "@/lib/api-error";
import { ListingStatus } from "@/types/admin.types";
import type { Property, PropertyListQuery } from "@/types";

const PAGE_LIMIT = 10;

function parseStatus(value: string | null): ListingStatus | undefined {
  return (Object.values(ListingStatus) as string[]).includes(value ?? "")
    ? (value as ListingStatus)
    : undefined;
}

function parsePage(value: string | null): number {
  const page = Number(value);
  return Number.isInteger(page) && page > 0 ? page : 1;
}

/**
 * Owner's own listings (/owner/properties): every status, with the
 * lifecycle actions the backend allows per status (edit/submit while
 * DRAFT or REJECTED, pause/resume while live, archive/delete to retire).
 * Filters (status, search, page) live in the URL search params.
 * Must sit inside a <Suspense> boundary (reads `useSearchParams()`).
 */
export function OwnerProperties() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const status = parseStatus(searchParams.get("status"));
  const searchTerm = searchParams.get("searchTerm") ?? "";
  const page = parsePage(searchParams.get("page"));

  const [searchInput, setSearchInput] = useState(searchTerm);
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const query: PropertyListQuery = {
    page,
    limit: PAGE_LIMIT,
    sortBy: "createdAt",
    sortOrder: "desc",
    ...(status ? { status } : {}),
    ...(searchTerm.trim() ? { searchTerm: searchTerm.trim() } : {}),
  };

  const { data, isPending, isError, error, refetch } = useMyProperties(query);
  const properties = data?.data ?? [];
  const meta = data?.meta;

  const { mutate: submitForReview } = useSubmitPropertyForReview();
  const { mutate: pause } = usePauseProperty();
  const { mutate: resume } = useResumeProperty();
  const { mutate: archive } = useArchiveProperty();
  const { mutate: remove } = useDeleteProperty();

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
    updateParams({ status: null, searchTerm: null, page: "1" });
  }

  function handleSubmitForReview(property: Property) {
    setBusyId(property.id);
    submitForReview(property.id, {
      onSuccess: () =>
        toast.add({
          title: "Submitted for review",
          description: "An admin will check your listing soon.",
          type: "success",
        }),
      onError: (err) =>
        toastError(err, "Failed to submit the property for review."),
      onSettled: () => setBusyId(null),
    });
  }

  function handlePause(property: Property) {
    setBusyId(property.id);
    pause(property.id, {
      onSuccess: () => toast.add({ title: "Listing paused", type: "success" }),
      onError: (err) => toastError(err, "Failed to pause the property."),
      onSettled: () => setBusyId(null),
    });
  }

  function handleResume(property: Property) {
    setBusyId(property.id);
    resume(property.id, {
      onSuccess: () =>
        toast.add({ title: "Listing is live again", type: "success" }),
      onError: (err) => toastError(err, "Failed to resume the property."),
      onSettled: () => setBusyId(null),
    });
  }

  function handleArchive(property: Property) {
    setBusyId(property.id);
    archive(property.id, {
      onSuccess: () => {
        toast.add({ title: "Listing archived", type: "success" });
        setConfirmingId(null);
      },
      onError: (err) => toastError(err, "Failed to archive the property."),
      onSettled: () => setBusyId(null),
    });
  }

  function handleDelete(property: Property) {
    setBusyId(property.id);
    remove(property.id, {
      onSuccess: () => {
        toast.add({ title: "Draft deleted", type: "success" });
        setConfirmingId(null);
      },
      onError: (err) => toastError(err, "Failed to delete the property."),
      onSettled: () => setBusyId(null),
    });
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="My listings"
        title="My properties"
        description="Drafts first, then submit for admin review to go live. Published listings can be paused and resumed anytime."
        action={
          <Button
            type="button"
            className="rounded-xl bg-[#176b5b] px-4 text-white hover:bg-[#12594c]"
            render={<Link href="/owner/properties/new" />}
          >
            <Plus aria-hidden="true" className="size-4" />
            Add property
          </Button>
        }
      />

      <div className="grid gap-3 sm:grid-cols-[1fr_200px]">
        <SearchInput
          value={searchInput}
          onChange={setSearchInput}
          placeholder="Search your listings…"
          ariaLabel="Search your properties"
        />
        <FilterSelect
          value={status ?? ""}
          onChange={(value) =>
            updateParams({ status: value || null, page: "1" })
          }
          ariaLabel="Filter by status"
        >
          <option value="">All statuses</option>
          {Object.values(ListingStatus).map((value) => (
            <option key={value} value={value}>
              {LISTING_STATUS_LABELS[value]}
            </option>
          ))}
        </FilterSelect>
      </div>

      {hasActiveFilters && <ClearFiltersButton onClick={clearFilters} />}

      {isPending ? (
        <div
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          aria-busy="true"
        >
          <span className="sr-only">Loading your properties…</span>
          {["a", "b", "c"].map((key) => (
            <Skeleton key={key} className="h-[340px] rounded-2xl" />
          ))}
        </div>
      ) : isError ? (
        <ListErrorState
          title="Failed to load your properties"
          message={getApiErrorMessage(error, "Failed to load your properties.")}
          onRetry={() => void refetch()}
        />
      ) : properties.length === 0 ? (
        <EmptyState
          title={
            hasActiveFilters
              ? "No listings match these filters."
              : "You haven't listed a property yet."
          }
          description={
            hasActiveFilters
              ? "Try another status or search term."
              : "Create your first listing — it starts as a draft you can polish before submitting it for review."
          }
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
            ) : (
              <Button
                type="button"
                className="mt-4 rounded-xl bg-[#176b5b] px-4 text-white hover:bg-[#12594c]"
                render={<Link href="/owner/properties/new" />}
              >
                <Plus aria-hidden="true" className="size-4" />
                Add property
              </Button>
            )
          }
        />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {properties.map((property) => {
              const editable = EDITABLE_LISTING_STATUSES.includes(
                property.status,
              );
              const busy = busyId === property.id;
              const confirming = confirmingId === property.id;
              const canArchive =
                property.status !== ListingStatus.ARCHIVED &&
                property.status !== ListingStatus.RENTED;

              return (
                <div key={property.id} className="space-y-2">
                  <PropertyCard property={property} showStatus />
                  {property.status === ListingStatus.REJECTED &&
                    property.rejectionReason && (
                      <p className="rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700">
                        Rejected: {property.rejectionReason}
                      </p>
                    )}
                  {property.status === ListingStatus.PENDING_REVIEW && (
                    <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-700">
                      With the admin review team — you&apos;ll be notified once
                      there&apos;s a decision.
                    </p>
                  )}

                  {confirming ? (
                    <InlineConfirm
                      message={
                        property.status === ListingStatus.DRAFT
                          ? "Delete this draft permanently?"
                          : "Archive this listing? It will no longer be visible."
                      }
                      busy={busy}
                      onConfirm={() =>
                        property.status === ListingStatus.DRAFT
                          ? handleDelete(property)
                          : handleArchive(property)
                      }
                      onCancel={() => setConfirmingId(null)}
                    />
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {editable && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={busy}
                          className="rounded-lg px-3"
                          render={
                            <Link
                              href={`/owner/properties/${property.id}/edit`}
                            />
                          }
                        >
                          <Pencil aria-hidden="true" className="size-4" />
                          Edit
                        </Button>
                      )}
                      {(property.status === ListingStatus.DRAFT ||
                        property.status === ListingStatus.REJECTED) && (
                        <Button
                          type="button"
                          size="sm"
                          disabled={busy}
                          onClick={() => handleSubmitForReview(property)}
                          className="rounded-lg bg-[#176b5b] px-3 text-white hover:bg-[#12594c]"
                        >
                          {busy ? (
                            <Spinner />
                          ) : (
                            <Send aria-hidden="true" className="size-4" />
                          )}
                          Submit for review
                        </Button>
                      )}
                      {property.status === ListingStatus.PUBLISHED && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={busy}
                          onClick={() => handlePause(property)}
                          className="rounded-lg px-3"
                        >
                          {busy ? (
                            <Spinner />
                          ) : (
                            <Pause aria-hidden="true" className="size-4" />
                          )}
                          Pause
                        </Button>
                      )}
                      {property.status === ListingStatus.PAUSED && (
                        <Button
                          type="button"
                          size="sm"
                          disabled={busy}
                          onClick={() => handleResume(property)}
                          className="rounded-lg bg-[#176b5b] px-3 text-white hover:bg-[#12594c]"
                        >
                          {busy ? (
                            <Spinner />
                          ) : (
                            <Play aria-hidden="true" className="size-4" />
                          )}
                          Resume
                        </Button>
                      )}
                      {property.status === ListingStatus.DRAFT && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          disabled={busy}
                          onClick={() => setConfirmingId(property.id)}
                          className="rounded-lg px-3 text-red-600 hover:bg-red-50 hover:text-red-700"
                        >
                          <Trash2 aria-hidden="true" className="size-4" />
                          Delete
                        </Button>
                      )}
                      {canArchive &&
                        property.status !== ListingStatus.DRAFT && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            disabled={busy}
                            onClick={() => setConfirmingId(property.id)}
                            className="rounded-lg px-3 text-[#40554d] hover:bg-[#eef4ef]"
                          >
                            <Archive aria-hidden="true" className="size-4" />
                            Archive
                          </Button>
                        )}
                      {!editable &&
                      property.status !== ListingStatus.PUBLISHED &&
                      property.status !== ListingStatus.PAUSED ? (
                        <span className="inline-flex items-center">
                          <PropertyStatusBadge status={property.status} />
                        </span>
                      ) : null}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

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
    </div>
  );
}

/** Page-level fallback while `useSearchParams` resolves (see page.tsx). */
export function OwnerPropertiesSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true">
      <span className="sr-only">Loading your properties…</span>
      <div className="space-y-3">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-9 w-52" />
        <Skeleton className="h-5 w-96 max-w-full" />
      </div>
      <Skeleton className="h-12 rounded-xl" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {["a", "b", "c"].map((key) => (
          <Skeleton key={key} className="h-[340px] rounded-2xl" />
        ))}
      </div>
    </div>
  );
}
