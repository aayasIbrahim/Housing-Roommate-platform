"use client";

import { useEffect, useState } from "react";

import { PropertyReviewsSection } from "@/components/modules/review/property-reviews-section";
import { ReviewsList } from "@/components/modules/review/reviews-list";
import { ReviewsSkeleton } from "@/components/modules/review/reviews-skeleton";
import { EmptyState, FilterSelect } from "@/components/shared";
import { Skeleton } from "@/components/ui/skeleton";
import { useMyProperties } from "@/hooks";
import { getApiErrorMessage } from "@/lib/api-error";

/** Max listings offered in the owner property picker (backend maxLimit is 100). */
const PROPERTY_LIMIT = 100;

/**
 * Owner reviews page (/owner/reviews): reviews the owner wrote as an
 * author (GET /reviews/my, same list as the seeker page) plus the
 * published reviews on the owner's own properties, where the owner can
 * respond publicly. There is no backend "received" list endpoint, so
 * the received side is scoped per property via the owner's listings.
 */
export function OwnerReviews() {
  return (
    <div className="space-y-10">
      <ReviewsList
        variant="my"
        heading={{
          eyebrow: "Reviews I wrote",
          title: "Reviews",
          description:
            "Reviews you wrote for completed stays. Pending ones can still be edited or deleted until an admin publishes them.",
        }}
      />
      <OwnerReceivedReviews />
    </div>
  );
}

function OwnerReceivedReviews() {
  const [selectedId, setSelectedId] = useState("");
  const { data, isPending, isError, error } = useMyProperties({
    page: 1,
    limit: PROPERTY_LIMIT,
    sortBy: "createdAt",
    sortOrder: "desc",
  });

  const properties = data?.data ?? [];
  const selected =
    properties.find((property) => property.id === selectedId) ?? properties[0];

  // Default the picker to the newest listing once the list arrives.
  useEffect(() => {
    if (!selectedId && properties[0]) {
      setSelectedId(properties[0].id);
    }
  }, [selectedId, properties]);

  return (
    <section aria-label="Reviews on your properties" className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-[#172a25]">
          Reviews on your properties
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Published reviews tenants left for your listings — respond to any of
          them publicly.
        </p>
      </div>

      {isPending ? (
        <div className="space-y-3" aria-busy="true">
          <Skeleton className="h-12 rounded-xl" />
          <ReviewsSkeleton />
        </div>
      ) : isError ? (
        <p className="text-sm text-red-600">
          {getApiErrorMessage(error, "Failed to load your properties.")}
        </p>
      ) : properties.length === 0 ? (
        <EmptyState
          title="No properties yet."
          description="Once you list a property and a tenant reviews a completed stay, their review will show up here."
        />
      ) : (
        <>
          <div className="sm:max-w-sm">
            <FilterSelect
              value={selected?.id ?? ""}
              onChange={setSelectedId}
              ariaLabel="Choose a property to see its reviews"
            >
              {properties.map((property) => (
                <option key={property.id} value={property.id}>
                  {property.title} · {property.city}
                </option>
              ))}
            </FilterSelect>
          </div>

          {selected && (
            <PropertyReviewsSection
              key={selected.id}
              propertyId={selected.id}
              ownerId={selected.ownerId}
            />
          )}
        </>
      )}
    </section>
  );
}
