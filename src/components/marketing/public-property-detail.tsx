"use client";

import { PropertyDetailContent } from "@/components/modules/property/property-detail-content";

/**
 * Guest-friendly listing detail for /properties/:id. Guests can read the
 * listing and its published reviews; booking/messaging prompts sign-in.
 */
export function PublicPropertyDetail({ id }: { id: string }) {
  return (
    <PropertyDetailContent
      id={id}
      backHref="/properties"
      backLabel="Back to properties"
      loginRedirectPath={`/properties/${id}`}
    />
  );
}
