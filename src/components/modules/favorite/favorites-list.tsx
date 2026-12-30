"use client";

import { Heart, RotateCcw } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import { AdminStatusBadge } from "@/components/admin/admin-status-badge";
import { FavoriteCard } from "@/components/modules/favorite/favorite-card";
import {
  formatFavoritedDate,
  getFavoriteUserName,
} from "@/components/modules/favorite/favorite.shared";
import { formatRentAmount } from "@/components/modules/property/property.shared";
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
import { Skeleton } from "@/components/ui/skeleton";
import { useFavoriteList, useDebounce, useGetMe } from "@/hooks";
import { getApiErrorMessage } from "@/lib/api-error";
import { dashboardPathByRole } from "@/routes";
import {
  ListingStatus,
  PropertyType,
  Role,
  type FavoriteListQuery,
  type FavoriteSortBy,
} from "@/types";

const PAGE_LIMIT = 10;

const SORT_OPTIONS: { value: string; label: string }[] = [
  { value: "createdAt:desc", label: "Recently favorited" },
  { value: "createdAt:asc", label: "Oldest favorites" },
];

function parsePropertyType(value: string | null): PropertyType | undefined {
  return (Object.values(PropertyType) as string[]).includes(value ?? "")
    ? (value as PropertyType)
    : undefined;
}

function parseStatus(value: string | null): ListingStatus | undefined {
  return (Object.values(ListingStatus) as string[]).includes(value ?? "")
    ? (value as ListingStatus)
    : undefined;
}

function parsePage(value: string | null): number {
  const page = Number(value);
  return Number.isInteger(page) && page > 0 ? page : 1;
}

function parseSort(value: string | null): {
  sortBy: FavoriteSortBy;
  sortOrder: "asc" | "desc";
} {
  const [sortBy, sortOrder] = (value ?? "").split(":");
  return {
    sortBy: "createdAt" as FavoriteSortBy,
    sortOrder: (sortBy === "createdAt" && sortOrder === "asc"
      ? "asc"
      : "desc") as "asc" | "desc",
  };
}

/**
 * Favorites screens: the signed-in user's saved properties (`mode="my"` —
 * seeker and owner dashboards, GET /favorites/my) as a card grid, or every
 * user's favorites (`mode="admin"` — GET /favorites/admin/all) as rows with
 * the favoriting user shown.
 *
 * Filters (search, property type, listing status in admin mode, sort, page)
 * live in the URL search params like the other lists, so views are
 * shareable. Removing a favorite happens on the card's heart toggle.
 *
 * Must sit inside a <Suspense> boundary (reads `useSearchParams()`).
 */
export function FavoritesList({ mode = "my" }: { mode?: "my" | "admin" }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { data: meData } = useGetMe();
  const user = meData?.data;
  const isAdmin = mode === "admin";

  const searchTerm = searchParams.get("searchTerm") ?? "";
  const propertyType = parsePropertyType(searchParams.get("propertyType"));
  const status = parseStatus(searchParams.get("status"));
  const page = parsePage(searchParams.get("page"));
  const { sortBy, sortOrder } = parseSort(searchParams.get("sort"));

  const [searchInput, setSearchInput] = useState(searchTerm);

  const query: FavoriteListQuery = {
    page,
    limit: PAGE_LIMIT,
    sortBy,
    sortOrder,
    ...(searchTerm.trim() ? { searchTerm: searchTerm.trim() } : {}),
    ...(propertyType ? { propertyType } : {}),
    ...(isAdmin && status ? { status } : {}),
  };

  const { data, isPending, isError, error, refetch, isFetching } =
    useFavoriteList(mode, query);
  const favorites = data?.data ?? [];
  const meta = data?.meta;

  // Latest search params, readable from the debounce effect without making
  // it re-run (and reset its timer) on every URL change.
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

  // Keep the input in sync when the URL changes from elsewhere (back
  // button, clear-filters button).
  useEffect(() => {
    setSearchInput(searchTerm);
  }, [searchTerm]);

  // Debounce the search box into the URL (and reset to page 1).
  const debouncedSearchInput = useDebounce(searchInput, 400);
  useEffect(() => {
    const trimmed = debouncedSearchInput.trim();
    if (trimmed !== searchTerm.trim()) {
      updateParams({ searchTerm: trimmed || null, page: "1" });
    }
  }, [debouncedSearchInput, searchTerm, updateParams]);

  const hasActiveFilters = Boolean(
    searchTerm.trim() || propertyType || (isAdmin && status),
  );

  function clearFilters() {
    setSearchInput("");
    updateParams({
      searchTerm: null,
      propertyType: null,
      status: null,
      page: "1",
    });
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={isAdmin ? "Moderation" : "Saved"}
        title="Favorites"
        description={
          isAdmin
            ? "Every property favorited by NestMate users. Use the filters to narrow by property type or listing status."
            : "Properties you saved with the heart — tap it again on a card to remove it. Listings that are no longer published keep their status badge."
        }
      />

      <div
        className={`grid gap-3 ${
          isAdmin
            ? "sm:grid-cols-[1fr_180px_180px_200px]"
            : "sm:grid-cols-[1fr_200px_200px]"
        }`}
      >
        <SearchInput
          value={searchInput}
          onChange={setSearchInput}
          placeholder="Search title, city or address…"
          ariaLabel="Search favorites"
        />
        <FilterSelect
          value={propertyType ?? ""}
          onChange={(value) =>
            updateParams({ propertyType: value || null, page: "1" })
          }
          ariaLabel="Filter by property type"
        >
          <option value="">All property types</option>
          {Object.values(PropertyType).map((value) => (
            <option key={value} value={value}>
              {value.replace("_", " ").toLowerCase()}
            </option>
          ))}
        </FilterSelect>
        {isAdmin && (
          <FilterSelect
            value={status ?? ""}
            onChange={(value) =>
              updateParams({ status: value || null, page: "1" })
            }
            ariaLabel="Filter by listing status"
          >
            <option value="">All listing statuses</option>
            {Object.values(ListingStatus).map((value) => (
              <option key={value} value={value}>
                {value.replace("_", " ").toLowerCase()}
              </option>
            ))}
          </FilterSelect>
        )}
        <FilterSelect
          value={`${sortBy}:${sortOrder}`}
          onChange={(value) => updateParams({ sort: value, page: "1" })}
          ariaLabel="Sort favorites"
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
        <FavoritesListSkeleton admin={isAdmin} />
      ) : isError ? (
        <ListErrorState
          title="Failed to load favorites"
          message={getApiErrorMessage(error, "Failed to load favorites.")}
          onRetry={() => void refetch()}
        />
      ) : favorites.length === 0 ? (
        <EmptyState
          icon={
            <Heart
              aria-hidden="true"
              className="mx-auto size-8 text-[#9db8ab]"
            />
          }
          title={
            hasActiveFilters
              ? "No favorites match these filters."
              : isAdmin
                ? "No favorites yet."
                : "No favorites yet."
          }
          description={
            hasActiveFilters
              ? "Try a different search term or clear the filters."
              : isAdmin
                ? "When users favorite a property, it will show up here."
                : "Tap the heart on any property to save it here for later."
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
            {meta ? `${meta.total} favorite${meta.total === 1 ? "" : "s"}` : ""}
            {isFetching ? " · Updating…" : ""}
          </p>

          {isAdmin ? (
            <ul className="space-y-3">
              {favorites.map((favorite) => {
                const property = favorite.property;
                const image = property.images[0];
                return (
                  <li
                    key={favorite.id}
                    className="flex flex-wrap items-center gap-4 rounded-2xl border border-[#dce5df] bg-white p-4 shadow-sm shadow-[#153b2f]/5"
                  >
                    {image?.url ? (
                      <img
                        src={image.url}
                        alt=""
                        className="size-14 shrink-0 rounded-xl object-cover"
                      />
                    ) : (
                      <span
                        aria-hidden="true"
                        className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-[#e6f2ed] text-[#9db8ab]"
                      >
                        <Heart className="size-6" />
                      </span>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="truncate text-sm font-semibold text-[#172a25]">
                          {property.title}
                        </h2>
                        <AdminStatusBadge status={property.status} />
                        <span className="text-xs text-muted-foreground">
                          {property.propertyType
                            .replace("_", " ")
                            .toLowerCase()}{" "}
                          · {property.city} ·{" "}
                          {formatRentAmount(
                            property.rentAmount,
                            property.currency,
                          )}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">
                        Favorited by{" "}
                        {getFavoriteUserName(favorite.user) ||
                          favorite.user.email}{" "}
                        ({favorite.user.email} · {favorite.user.role}) on{" "}
                        {formatFavoritedDate(favorite.createdAt)} · Owner:{" "}
                        {getFavoriteUserName(property.owner) || "—"}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {favorites.map((favorite) => (
                <FavoriteCard
                  key={favorite.id}
                  favorite={favorite}
                  href={
                    user?.role === Role.SEEKER
                      ? `${dashboardPathByRole[user.role]}/properties/${favorite.property.id}`
                      : undefined
                  }
                />
              ))}
            </div>
          )}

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

function FavoritesListSkeleton({ admin = false }: { admin?: boolean }) {
  const keys = ["a", "b", "c", "d", "e", "f"];
  return (
    <div aria-busy="true">
      <span className="sr-only">Loading favorites…</span>
      {admin ? (
        <div className="space-y-3">
          {keys.map((key) => (
            <Skeleton key={key} className="h-[88px] rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {keys.map((key) => (
            <Skeleton key={key} className="h-[340px] rounded-2xl" />
          ))}
        </div>
      )}
    </div>
  );
}

/** Page-level fallback while `useSearchParams` resolves (see page.tsx). */
export function FavoritesSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true">
      <span className="sr-only">Loading favorites…</span>
      <div className="space-y-3">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-9 w-48" />
        <Skeleton className="h-5 w-96 max-w-full" />
      </div>
      <Skeleton className="h-12 rounded-xl" />
      <FavoritesListSkeleton />
    </div>
  );
}
