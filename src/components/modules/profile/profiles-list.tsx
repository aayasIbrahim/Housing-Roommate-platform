"use client";

import { Languages, RotateCcw, Trash2, UserRound } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import { AdminStatusBadge } from "@/components/admin/admin-status-badge";
import { formatBudgetRange } from "@/components/modules/profile/profile.shared";
import { UserProfileButton } from "@/components/modules/profile/user-profile-button";
import { formatPropertyDate } from "@/components/modules/property/property.shared";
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
import { toast } from "@/components/ui/toast";
import { useAllProfiles, useDebounce, useDeleteProfileByUser } from "@/hooks";
import { getApiErrorMessage } from "@/lib/api-error";
import {
  Gender,
  PropertyType,
  type ProfileListQuery,
  type ProfileSortBy,
} from "@/types";

const PAGE_LIMIT = 10;

const SORT_OPTIONS: { value: string; label: string }[] = [
  { value: "createdAt:desc", label: "Newest profiles" },
  { value: "createdAt:asc", label: "Oldest profiles" },
  { value: "updatedAt:desc", label: "Recently updated" },
  { value: "moveInDate:asc", label: "Earliest move-in" },
  { value: "budgetMax:asc", label: "Lowest budget max" },
  { value: "budgetMax:desc", label: "Highest budget max" },
];

function parseGender(value: string | null): Gender | undefined {
  return (Object.values(Gender) as string[]).includes(value ?? "")
    ? (value as Gender)
    : undefined;
}

function parsePropertyType(value: string | null): PropertyType | undefined {
  return (Object.values(PropertyType) as string[]).includes(value ?? "")
    ? (value as PropertyType)
    : undefined;
}

function parseBooleanFilter(value: string | null): boolean | undefined {
  return value === "true" ? true : value === "false" ? false : undefined;
}

function parsePage(value: string | null): number {
  const page = Number(value);
  return Number.isInteger(page) && page > 0 ? page : 1;
}

function parseSort(value: string | null): {
  sortBy: ProfileSortBy;
  sortOrder: "asc" | "desc";
} {
  const [sortBy, sortOrder] = (value ?? "").split(":");
  const valid: ProfileSortBy[] = [
    "createdAt",
    "updatedAt",
    "moveInDate",
    "budgetMin",
    "budgetMax",
  ];
  return {
    sortBy: valid.includes(sortBy as ProfileSortBy)
      ? (sortBy as ProfileSortBy)
      : "createdAt",
    sortOrder: sortOrder === "asc" ? "asc" : "desc",
  };
}

/**
 * Admin profile browser (GET /profiles/admin/all): every user's public
 * profile with search and preference filters (gender, property type, pets,
 * smoker). "View profile" opens the full read-only profile; "Delete"
 * removes the profile row (audited server-side; the account stays).
 *
 * Filters live in the URL search params like the other admin lists.
 * Must sit inside a <Suspense> boundary (reads `useSearchParams()`).
 */
export function ProfilesList() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const searchTerm = searchParams.get("searchTerm") ?? "";
  const gender = parseGender(searchParams.get("gender"));
  const propertyType = parsePropertyType(
    searchParams.get("preferredPropertyType"),
  );
  const hasPets = parseBooleanFilter(searchParams.get("hasPets"));
  const isSmoker = parseBooleanFilter(searchParams.get("isSmoker"));
  const page = parsePage(searchParams.get("page"));
  const { sortBy, sortOrder } = parseSort(searchParams.get("sort"));

  const [searchInput, setSearchInput] = useState(searchTerm);
  const [confirmingDeleteUserId, setConfirmingDeleteUserId] = useState<
    string | null
  >(null);
  const [deletingUserId, setDeletingUserId] = useState<string | null>(null);

  const query: ProfileListQuery = {
    page,
    limit: PAGE_LIMIT,
    sortBy,
    sortOrder,
    ...(searchTerm.trim() ? { searchTerm: searchTerm.trim() } : {}),
    ...(gender ? { gender } : {}),
    ...(propertyType ? { preferredPropertyType: propertyType } : {}),
    ...(hasPets !== undefined ? { hasPets } : {}),
    ...(isSmoker !== undefined ? { isSmoker } : {}),
  };

  const { data, isPending, isError, error, refetch, isFetching } =
    useAllProfiles(query);
  const profiles = data?.data ?? [];
  const meta = data?.meta;

  const { mutate: deleteProfile, isPending: isDeleting } =
    useDeleteProfileByUser();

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

  useEffect(() => {
    setSearchInput(searchTerm);
  }, [searchTerm]);

  const debouncedSearchInput = useDebounce(searchInput, 400);
  useEffect(() => {
    const trimmed = debouncedSearchInput.trim();
    if (trimmed !== searchTerm.trim()) {
      updateParams({ searchTerm: trimmed || null, page: "1" });
    }
  }, [debouncedSearchInput, searchTerm, updateParams]);

  const hasActiveFilters = Boolean(
    searchTerm.trim() ||
      gender ||
      propertyType ||
      hasPets !== undefined ||
      isSmoker !== undefined,
  );

  function clearFilters() {
    setSearchInput("");
    updateParams({
      searchTerm: null,
      gender: null,
      preferredPropertyType: null,
      hasPets: null,
      isSmoker: null,
      page: "1",
    });
  }

  function handleDelete(userId: string) {
    if (isDeleting) return;
    setDeletingUserId(userId);
    deleteProfile(userId, {
      onSuccess: () => {
        toast.add({ title: "Profile deleted", type: "success" });
        setConfirmingDeleteUserId(null);
      },
      onError: (err) => toastError(err, "Failed to delete this profile."),
      onSettled: () => setDeletingUserId(null),
    });
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Moderation"
        title="Profiles"
        description="Every member's public profile — search by name, email, bio or preferences, open one to read it fully, or remove a profile that breaks policy."
      />

      <div className="grid gap-3 sm:grid-cols-[1fr_170px_180px_150px_150px_190px]">
        <SearchInput
          value={searchInput}
          onChange={setSearchInput}
          placeholder="Search name, email, bio, occupation…"
          ariaLabel="Search profiles"
        />
        <FilterSelect
          value={gender ?? ""}
          onChange={(value) =>
            updateParams({ gender: value || null, page: "1" })
          }
          ariaLabel="Filter by gender"
        >
          <option value="">All genders</option>
          {Object.values(Gender).map((value) => (
            <option key={value} value={value}>
              {value.replace("_", " ").toLowerCase()}
            </option>
          ))}
        </FilterSelect>
        <FilterSelect
          value={propertyType ?? ""}
          onChange={(value) =>
            updateParams({
              preferredPropertyType: value || null,
              page: "1",
            })
          }
          ariaLabel="Filter by preferred property type"
        >
          <option value="">All property types</option>
          {Object.values(PropertyType).map((value) => (
            <option key={value} value={value}>
              {value.replace("_", " ").toLowerCase()}
            </option>
          ))}
        </FilterSelect>
        <FilterSelect
          value={searchParams.get("hasPets") ?? ""}
          onChange={(value) =>
            updateParams({ hasPets: value || null, page: "1" })
          }
          ariaLabel="Filter by has pets"
        >
          <option value="">Pets: any</option>
          <option value="true">Has pets</option>
          <option value="false">No pets</option>
        </FilterSelect>
        <FilterSelect
          value={searchParams.get("isSmoker") ?? ""}
          onChange={(value) =>
            updateParams({ isSmoker: value || null, page: "1" })
          }
          ariaLabel="Filter by smoker"
        >
          <option value="">Smoker: any</option>
          <option value="true">Smoker</option>
          <option value="false">Non-smoker</option>
        </FilterSelect>
        <FilterSelect
          value={`${sortBy}:${sortOrder}`}
          onChange={(value) => updateParams({ sort: value, page: "1" })}
          ariaLabel="Sort profiles"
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
        <ProfilesListSkeleton />
      ) : isError ? (
        <ListErrorState
          title="Failed to load profiles"
          message={getApiErrorMessage(error, "Failed to load profiles.")}
          onRetry={() => void refetch()}
        />
      ) : profiles.length === 0 ? (
        <EmptyState
          icon={
            <UserRound
              aria-hidden="true"
              className="mx-auto size-8 text-[#9db8ab]"
            />
          }
          title={
            hasActiveFilters
              ? "No profiles match these filters."
              : "No profiles yet."
          }
          description={
            hasActiveFilters
              ? "Try a different search term or clear the filters."
              : "Member profiles will show up here once users save their bio and preferences."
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
            {meta ? `${meta.total} profile${meta.total === 1 ? "" : "s"}` : ""}
            {isFetching ? " · Updating…" : ""}
          </p>

          <ul className="space-y-3">
            {profiles.map((profile) => {
              const user = profile.user;
              const fullName =
                [user.firstName, user.lastName].filter(Boolean).join(" ") ||
                user.email;
              const initials =
                `${user.firstName?.charAt(0) ?? ""}${user.lastName?.charAt(0) ?? ""}` ||
                user.email.charAt(0);
              return (
                <li
                  key={profile.id}
                  className="rounded-2xl border border-[#dce5df] bg-white p-5 shadow-sm shadow-[#153b2f]/5"
                >
                  <div className="flex flex-wrap items-start gap-4">
                    {user.imageUrl ? (
                      <img
                        src={user.imageUrl}
                        alt=""
                        className="size-11 shrink-0 rounded-full object-cover"
                      />
                    ) : (
                      <span
                        aria-hidden="true"
                        className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#176b5b] text-sm font-semibold text-white"
                      >
                        {initials.toUpperCase()}
                      </span>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-sm font-semibold text-[#172a25]">
                          {fullName}
                        </h2>
                        <AdminStatusBadge status={user.role} />
                        <AdminStatusBadge status={user.status} />
                      </div>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {user.email}
                        {user.phone ? ` · ${user.phone}` : ""}
                      </p>
                      {profile.bio && (
                        <p className="mt-1 line-clamp-2 text-sm text-[#40554d]">
                          {profile.bio}
                        </p>
                      )}
                      <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                        {profile.occupation && (
                          <span>{profile.occupation}</span>
                        )}
                        {profile.preferredCity && (
                          <span>Prefers {profile.preferredCity}</span>
                        )}
                        <span>
                          Budget{" "}
                          {formatBudgetRange(
                            profile.budgetMin,
                            profile.budgetMax,
                          )}
                        </span>
                        {profile.moveInDate && (
                          <span>
                            Move-in {formatPropertyDate(profile.moveInDate)}
                          </span>
                        )}
                        {profile.languages.length > 0 && (
                          <span className="inline-flex items-center gap-1">
                            <Languages
                              aria-hidden="true"
                              className="size-3.5"
                            />
                            {profile.languages.slice(0, 3).join(", ")}
                            {profile.languages.length > 3
                              ? ` +${profile.languages.length - 3}`
                              : ""}
                          </span>
                        )}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <UserProfileButton userId={user.id} />
                      {confirmingDeleteUserId === user.id ? (
                        <InlineConfirm
                          message="Delete this user's profile? Their account stays."
                          confirmLabel="Yes, delete"
                          busy={deletingUserId === user.id}
                          onConfirm={() => handleDelete(user.id)}
                          onCancel={() => setConfirmingDeleteUserId(null)}
                        />
                      ) : (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setConfirmingDeleteUserId(user.id)}
                          className="rounded-lg px-3 text-red-600 hover:bg-red-50 hover:text-red-700"
                        >
                          <Trash2 aria-hidden="true" className="size-4" />
                          Delete
                        </Button>
                      )}
                    </div>
                  </div>
                </li>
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
    </div>
  );
}

function ProfilesListSkeleton() {
  return (
    <div className="space-y-3" aria-busy="true">
      <span className="sr-only">Loading profiles…</span>
      {["a", "b", "c", "d", "e"].map((key) => (
        <Skeleton key={key} className="h-[120px] rounded-2xl" />
      ))}
    </div>
  );
}

/** Page-level fallback while `useSearchParams` resolves (see page.tsx). */
export function ProfilesSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true">
      <span className="sr-only">Loading profiles…</span>
      <div className="space-y-3">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-9 w-48" />
        <Skeleton className="h-5 w-96 max-w-full" />
      </div>
      <Skeleton className="h-12 rounded-xl" />
      <ProfilesListSkeleton />
    </div>
  );
}
