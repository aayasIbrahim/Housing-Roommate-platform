"use client";

import { RotateCcw } from "lucide-react";
import { useState } from "react";

import { PropertyCard } from "@/components/modules/property/property-card";
import {
  EmptyState,
  ListErrorState,
  Pagination,
  SearchInput,
} from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useDebounce, usePublicProperties } from "@/hooks";
import { getApiErrorMessage } from "@/lib/api-error";
import type { PropertyListQuery } from "@/types";

const PAGE_LIMIT = 9;

const filterInputClassName =
  "h-12 rounded-xl border-[#dce5df] bg-white px-3.5 shadow-sm shadow-[#153b2f]/[0.03] placeholder:text-[#a0ada6] focus-visible:border-[#38836d] focus-visible:ring-[#38836d]/15";

/**
 * Public property browser: debounced keyword/city filters, live published
 * listings and pagination. Guests can browse freely and sign in when they
 * want to open a listing.
 */
export function PublicPropertiesBrowser() {
  const [searchInput, setSearchInput] = useState("");
  const [cityInput, setCityInput] = useState("");
  const [page, setPage] = useState(1);

  const searchTerm = useDebounce(searchInput, 350).trim();
  const city = useDebounce(cityInput, 350).trim();

  const query: PropertyListQuery = {
    page,
    limit: PAGE_LIMIT,
    sortBy: "createdAt",
    sortOrder: "desc",
    ...(searchTerm ? { searchTerm } : {}),
    ...(city ? { city } : {}),
  };

  const { data, isPending, isError, error, refetch } =
    usePublicProperties(query);
  const properties = data?.data ?? [];
  const meta = data?.meta;
  const hasFilters = Boolean(searchInput.trim() || cityInput.trim());

  function clearFilters() {
    setSearchInput("");
    setCityInput("");
    setPage(1);
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-3 rounded-2xl border border-[#dce5df] bg-white p-4 shadow-sm shadow-[#153b2f]/5 sm:grid-cols-[1.4fr_1fr_auto]">
        <SearchInput
          value={searchInput}
          onChange={(value) => {
            setSearchInput(value);
            setPage(1);
          }}
          placeholder="Search by title, area or address..."
          ariaLabel="Search properties"
        />
        <Input
          value={cityInput}
          onChange={(event) => {
            setCityInput(event.target.value);
            setPage(1);
          }}
          placeholder="City (e.g. Dhaka)"
          aria-label="Filter by city"
          className={filterInputClassName}
        />
        <Button
          type="button"
          variant="outline"
          onClick={clearFilters}
          disabled={!hasFilters}
          className="h-12 rounded-xl px-5"
        >
          <RotateCcw aria-hidden="true" className="size-4" />
          Clear
        </Button>
      </div>

      {isPending ? (
        <div
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          aria-busy="true"
        >
          <span className="sr-only">Loading properties...</span>
          {["a", "b", "c", "d", "e", "f"].map((key) => (
            <Skeleton key={key} className="h-[320px] rounded-2xl" />
          ))}
        </div>
      ) : isError ? (
        <ListErrorState
          title="Failed to load properties"
          message={getApiErrorMessage(
            error,
            "We could not reach the listings service. Please try again.",
          )}
          onRetry={() => void refetch()}
        />
      ) : properties.length === 0 ? (
        <EmptyState
          title={
            hasFilters
              ? "No properties match your search."
              : "No live listings yet."
          }
          description={
            hasFilters
              ? "Try a different city or a shorter search term, or clear the filters."
              : "Published properties from owners will show up here."
          }
          action={
            hasFilters ? (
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
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {meta
              ? `${meta.total} propert${meta.total === 1 ? "y" : "ies"} found`
              : `${properties.length} properties`}
          </p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {properties.map((property) => (
              <PropertyCard
                key={property.id}
                property={property}
                href={`/login?redirect=${encodeURIComponent(
                  `/seeker/properties/${property.id}`,
                )}`}
              />
            ))}
          </div>
          {meta && (
            <Pagination
              page={meta.page}
              totalPages={meta.totalPages}
              total={meta.total}
              onPageChange={setPage}
            />
          )}
        </>
      )}
    </div>
  );
}
