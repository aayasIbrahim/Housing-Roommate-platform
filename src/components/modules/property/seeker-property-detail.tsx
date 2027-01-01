"use client";

import { PropertyDetailContent } from "@/components/modules/property/property-detail-content";

/** Seeker-facing listing detail (/seeker/properties/:id). */
export function SeekerPropertyDetail({ id }: { id: string }) {
  return (
    <PropertyDetailContent
      id={id}
      backHref="/seeker/properties"
      loginRedirectPath={`/seeker/properties/${id}`}
    />
  );
}
