"use client";

import { RotateCcw } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import { FavoriteToggle } from "@/components/modules/favorite/favorite-toggle";
import { PropertyCard } from "@/components/modules/property/property-card";
import {
  FURNISHING_LABELS,
  PROPERTY_TYPE_LABELS,
  RENTAL_PERIOD_LABELS,
} from "@/components/modules/property/property.shared";
import { inputClassName } from "@/components/modules/owner-application/owner-application.shared";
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
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useDebounce, usePublicProperties } from "@/hooks";
import { getApiErrorMessage } from "@/lib/api-error";
import {
  FurnishingStatus,
  PropertyType,
  RentalPeriod,
  type PropertyListQuery,
  type PropertySortBy,
} from "@/types";

const PAGE_LIMIT = 12;

const SORT_OPTIONS: { value: string; label: string }[] = [
  { value: "createdAt:desc", label: "Newest first" },
  { value: "createdAt:asc", label: "Oldest first" },
  { value: "rentAmount:asc", label: "Rent: low to high" },
  { value: "rentAmount:desc", label: "Rent: high to low" },
  { value: "availableFrom:asc", label: "Available soonest" },
  { value: "viewsCount:desc", label: "Most viewed" },
];

function parsePage(value: string | null): number {
  const page = Number(value);
  return Number.isInteger(page) && page > 0 ? page : 1;
}

function parseSort(value: string | null): {
  sortBy: PropertySortBy;
  sortOrder: "asc" | "desc";
} {
  const [sortBy, sortOrder] = (value ?? "").split(":");
  const validSortBy: PropertySortBy[] = [
    "createdAt",
    "rentAmount",
    "availableFrom",
    "viewsCount",
  ];
  return {
    sortBy: validSortBy.includes(sortBy as PropertySortBy)
      ? (sortBy as PropertySortBy)
      : "createdAt",
    sortOrder: sortOrder === "asc" ? "asc" : "desc",
  };
}

function parseEnum<T extends string>(
  value: string | null,
  values: readonly T[],
): T | undefined {
  return values.includes(value as T) ? (value as T) : undefined;
}

function parseNonNegativeNumber(value: string | null): number | undefined {
  if (value === null || value.trim() === "") return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined;
}

/**
 * Seeker property browse (/seeker/properties): public PUBLISHED listings
 * with search/filter/sort/pagination in the URL search params (like the
 * admin users screen). Text-like filters (search, city, rent range) go
 * through `useDebounce` before they touch the URL. Must sit inside a
 * <Suspense> boundary (reads `useSearchParams()`).
 */
export function SeekerProperties() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const searchTerm = searchParams.get("searchTerm") ?? "";
  const city = searchParams.get("city") ?? "";
  const minRentParam = searchParams.get("minRent") ?? "";
  const maxRentParam = searchParams.get("maxRent") ?? "";
  const propertyType = parseEnum<PropertyType>(
    searchParams.get("propertyType"),
    Object.values(PropertyType),
  );
  const furnishing = parseEnum<FurnishingStatus>(
    searchParams.get("furnishing"),
    Object.values(FurnishingStatus),
  );
  const rentalPeriod = parseEnum<RentalPeriod>(
    searchParams.get("rentalPeriod"),
    Object.values(RentalPeriod),
  );
  const bedrooms = parseNonNegativeNumber(searchParams.get("bedrooms"));
  const page = parsePage(searchParams.get("page"));
  const { sortBy, sortOrder } = parseSort(searchParams.get("sort"));

  const [searchInput, setSearchInput] = useState(searchTerm);
  const [cityInput, setCityInput] = useState(city);
  const [minRentInput, setMinRentInput] = useState(minRentParam);
  const [maxRentInput, setMaxRentInput] = useState(maxRentParam);

  const query: PropertyListQuery = {
    page,
    limit: PAGE_LIMIT,
    sortBy,
    sortOrder,
    ...(searchTerm.trim() ? { searchTerm: searchTerm.trim() } : {}),
    ...(city.trim() ? { city: city.trim() } : {}),
    ...(propertyType ? { propertyType } : {}),
    ...(furnishing ? { furnishing } : {}),
    ...(rentalPeriod ? { rentalPeriod } : {}),
    ...(bedrooms !== undefined ? { bedrooms } : {}),
    ...(parseNonNegativeNumber(minRentParam) !== undefined
      ? { minRent: parseNonNegativeNumber(minRentParam) }
      : {}),
    ...(parseNonNegativeNumber(maxRentParam) !== undefined
      ? { maxRent: parseNonNegativeNumber(maxRentParam) }
      : {}),
  };

  const { data, isPending, isError, error, refetch } =
    usePublicProperties(query);
  const properties = data?.data ?? [];
  const meta = data?.meta;

  // Latest search params, readable from the debounce effects without
  // making them re-run on every URL change.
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

  // Keep the inputs in sync when the URL changes from elsewhere (back
  // button, clear-filters button).
  useEffect(() => setSearchInput(searchTerm), [searchTerm]);
  useEffect(() => setCityInput(city), [city]);
  useEffect(() => setMinRentInput(minRentParam), [minRentParam]);
  useEffect(() => setMaxRentInput(maxRentParam), [maxRentParam]);

  // Debounced text filters write into the URL (and reset to page 1).
  const debouncedSearch = useDebounce(searchInput, 400);
  useEffect(() => {
    const trimmed = debouncedSearch.trim();
    if (trimmed !== searchTerm.trim()) {
      updateParams({ searchTerm: trimmed || null, page: "1" });
    }
  }, [debouncedSearch, searchTerm, updateParams]);

  const debouncedCity = useDebounce(cityInput, 400);
  useEffect(() => {
    const trimmed = debouncedCity.trim();
    if (trimmed !== city.trim()) {
      updateParams({ city: trimmed || null, page: "1" });
    }
  }, [debouncedCity, city, updateParams]);

  const debouncedMinRent = useDebounce(minRentInput, 400);
  useEffect(() => {
    if (debouncedMinRent.trim() !== minRentParam.trim()) {
      updateParams({
        minRent: debouncedMinRent.trim() || null,
        page: "1",
      });
    }
  }, [debouncedMinRent, minRentParam, updateParams]);

  const debouncedMaxRent = useDebounce(maxRentInput, 400);
  useEffect(() => {
    if (debouncedMaxRent.trim() !== maxRentParam.trim()) {
      updateParams({
        maxRent: debouncedMaxRent.trim() || null,
        page: "1",
      });
    }
  }, [debouncedMaxRent, maxRentParam, updateParams]);

  const hasActiveFilters = Boolean(
    searchTerm.trim() ||
      city.trim() ||
      minRentParam ||
      maxRentParam ||
      propertyType ||
      furnishing ||
      rentalPeriod ||
      bedrooms !== undefined,
  );

  function clearFilters() {
    setSearchInput("");
    setCityInput("");
    setMinRentInput("");
    setMaxRentInput("");
    updateParams({
      searchTerm: null,
      city: null,
      minRent: null,
      maxRent: null,
      propertyType: null,
      furnishing: null,
      rentalPeriod: null,
      bedrooms: null,
      page: "1",
    });
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Find a home"
        title="Browse properties"
        description="Live listings from NestMate owners. Filter by city, budget and type, then open a listing for photos and details."
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <SearchInput
          value={searchInput}
          onChange={setSearchInput}
          placeholder="Search title, area or address…"
          ariaLabel="Search properties"
        />
        <Input
          value={cityInput}
          onChange={(event) => setCityInput(event.target.value)}
          placeholder="City (e.g. Dhaka)"
          aria-label="Filter by city"
          className={inputClassName}
        />
        <FilterSelect
          value={propertyType ?? ""}
          onChange={(value) =>
            updateParams({ propertyType: value || null, page: "1" })
          }
          ariaLabel="Filter by property type"
        >
          <option value="">All types</option>
          {Object.values(PropertyType).map((value) => (
            <option key={value} value={value}>
              {PROPERTY_TYPE_LABELS[value]}
            </option>
          ))}
        </FilterSelect>
        <FilterSelect
          value={furnishing ?? ""}
          onChange={(value) =>
            updateParams({ furnishing: value || null, page: "1" })
          }
          ariaLabel="Filter by furnishing"
        >
          <option value="">Any furnishing</option>
          {Object.values(FurnishingStatus).map((value) => (
            <option key={value} value={value}>
              {FURNISHING_LABELS[value]}
            </option>
          ))}
        </FilterSelect>
        <FilterSelect
          value={rentalPeriod ?? ""}
          onChange={(value) =>
            updateParams({ rentalPeriod: value || null, page: "1" })
          }
          ariaLabel="Filter by rental period"
        >
          <option value="">Any rental period</option>
          {Object.values(RentalPeriod).map((value) => (
            <option key={value} value={value}>
              Per {RENTAL_PERIOD_LABELS[value]}
            </option>
          ))}
        </FilterSelect>
        <FilterSelect
          value={bedrooms !== undefined ? String(bedrooms) : ""}
          onChange={(value) =>
            updateParams({ bedrooms: value || null, page: "1" })
          }
          ariaLabel="Filter by minimum bedrooms"
        >
          <option value="">Any bedrooms</option>
          {[1, 2, 3, 4, 5].map((count) => (
            <option key={count} value={count}>
              {count}+ bedrooms
            </option>
          ))}
        </FilterSelect>
        <div className="grid grid-cols-2 gap-2">
          <Input
            value={minRentInput}
            onChange={(event) => setMinRentInput(event.target.value)}
            placeholder="Min rent"
            inputMode="decimal"
            aria-label="Minimum rent"
            className={inputClassName}
          />
          <Input
            value={maxRentInput}
            onChange={(event) => setMaxRentInput(event.target.value)}
            placeholder="Max rent"
            inputMode="decimal"
            aria-label="Maximum rent"
            className={inputClassName}
          />
        </div>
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

      {isPending ? (
        <div
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          aria-busy="true"
        >
          <span className="sr-only">Loading properties…</span>
          {["a", "b", "c", "d", "e", "f"].map((key) => (
            <Skeleton key={key} className="h-[300px] rounded-2xl" />
          ))}
        </div>
      ) : isError ? (
        <ListErrorState
          title="Failed to load properties"
          message={getApiErrorMessage(error, "Failed to load properties.")}
          onRetry={() => void refetch()}
        />
      ) : properties.length === 0 ? (
        <EmptyState
          title={
            hasActiveFilters
              ? "No properties match these filters."
              : "No live listings yet."
          }
          description={
            hasActiveFilters
              ? "Try widening your rent range or clearing a filter or two."
              : "Published properties from owners will show up here."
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
            ) : undefined
          }
        />
      ) : (
        <>
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {meta
              ? `${meta.total} propert${meta.total === 1 ? "y" : "ies"}${meta.totalPages > 1 ? ` · page ${meta.page} of ${meta.totalPages}` : ""}`
              : ""}
          </p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {properties.map((property) => (
              <div key={property.id} className="relative">
                <PropertyCard
                  property={property}
                  href={`/seeker/properties/${property.id}`}
                />
                <span className="absolute top-3 right-3 z-10">
                  <FavoriteToggle
                    propertyId={property.id}
                    ownerId={property.ownerId}
                  />
                </span>
              </div>
            ))}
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
export function SeekerPropertiesSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true">
      <span className="sr-only">Loading properties…</span>
      <div className="space-y-3">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-5 w-96 max-w-full" />
      </div>
      <Skeleton className="h-12 rounded-xl" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {["a", "b", "c", "d", "e", "f"].map((key) => (
          <Skeleton key={key} className="h-[300px] rounded-2xl" />
        ))}
      </div>
    </div>
  );
}
