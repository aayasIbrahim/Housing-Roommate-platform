"use client";

import { PropertyCard } from "@/components/modules/property/property-card";
import { EmptyState, LinkButton, ListErrorState } from "@/components/shared";
import { Skeleton } from "@/components/ui/skeleton";
import { usePublicProperties } from "@/hooks";
import { getApiErrorMessage } from "@/lib/api-error";
import type { Property } from "@/types";

const SHOWCASE_LIMIT = 3;

function propertyHref(property: Property) {
  return `/login?redirect=${encodeURIComponent(
    `/seeker/properties/${property.id}`,
  )}`;
}

interface PublicPropertiesShowcaseProps {
  limit?: number;
  className?: string;
}

/**
 * Compact "latest listings" grid for the home page. Guests are sent to
 * sign in before opening a listing, then land right on its detail page.
 */
export function PublicPropertiesShowcase({
  limit = SHOWCASE_LIMIT,
  className,
}: PublicPropertiesShowcaseProps) {
  const { data, isPending, isError, error, refetch } = usePublicProperties({
    page: 1,
    limit,
    sortBy: "createdAt",
    sortOrder: "desc",
  });
  const properties = data?.data ?? [];

  if (isPending) {
    return (
      <div className={className} aria-busy="true">
        <span className="sr-only">Loading latest properties...</span>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {["a", "b", "c"].map((key) => (
            <Skeleton key={key} className="h-[320px] rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className={className}>
        <ListErrorState
          title="Unable to load listings"
          message={getApiErrorMessage(
            error,
            "We could not reach the listings service. Please try again.",
          )}
          onRetry={() => void refetch()}
        />
      </div>
    );
  }

  if (properties.length === 0) {
    return (
      <div className={className}>
        <EmptyState
          title="No live listings yet."
          description="New homes from verified owners will appear here as soon as they are published."
          action={
            <LinkButton
              href="/register"
              variant="outline"
              className="mt-4 rounded-xl px-4"
            >
              List your property
            </LinkButton>
          }
        />
      </div>
    );
  }

  return (
    <div className={className}>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {properties.map((property) => (
          <PropertyCard
            key={property.id}
            property={property}
            href={propertyHref(property)}
          />
        ))}
      </div>
    </div>
  );
}
