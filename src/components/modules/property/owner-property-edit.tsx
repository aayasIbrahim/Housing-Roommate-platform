"use client";

import Link from "next/link";

import { AuthLoading } from "@/components/auth";
import { PropertyForm } from "@/components/modules/property/property-form";
import { useProperty } from "@/hooks";
import { getApiErrorMessage } from "@/lib/api-error";

/** Owner edit screen (/owner/properties/:id/edit): loads the listing, then the shared form. */
export function OwnerPropertyEdit({ id }: { id: string }) {
  const { data, isPending, isError, error } = useProperty(id);

  if (isPending) return <AuthLoading label="Loading property…" />;

  if (isError || !data) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-red-600">
          {getApiErrorMessage(error, "Failed to load this property.")}
        </p>
        <Link
          href="/owner/properties"
          className="inline-flex text-sm font-semibold text-[#176b5b] hover:underline"
        >
          Back to my properties
        </Link>
      </div>
    );
  }

  return <PropertyForm property={data.data} />;
}
