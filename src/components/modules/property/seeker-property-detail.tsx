"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";

import { AuthLoading } from "@/components/auth";
import { PropertyDetailView } from "@/components/modules/property/property-detail-view";
import { useProperty } from "@/hooks";
import { getApiErrorMessage } from "@/lib/api-error";

/** Seeker-facing listing detail (/seeker/properties/:id). */
export function SeekerPropertyDetail({ id }: { id: string }) {
  const { data, isPending, isError, error } = useProperty(id);

  return (
    <div className="space-y-6">
      <Link
        href="/seeker/properties"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#176b5b] hover:text-[#104c40] hover:underline"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Back to properties
      </Link>

      {isPending ? (
        <AuthLoading label="Loading property…" />
      ) : isError || !data ? (
        <p className="text-sm text-red-600">
          {getApiErrorMessage(error, "Failed to load this property.")}
        </p>
      ) : (
        <PropertyDetailView property={data.data} />
      )}
    </div>
  );
}
