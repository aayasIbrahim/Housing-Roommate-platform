"use client";

import { TriangleAlert } from "lucide-react";

import { Button } from "@/components/ui/button";

interface ListErrorStateProps {
  title: string;
  /** Human-readable message (usually from `getApiErrorMessage`). */
  message: string;
  /** When provided, a Retry button is shown. */
  onRetry?: () => void;
}

/** Red error box with an optional Retry button for failed list loads. */
export function ListErrorState({
  title,
  message,
  onRetry,
}: ListErrorStateProps) {
  return (
    <section className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
      <TriangleAlert
        aria-hidden="true"
        className="mx-auto size-8 text-red-500"
      />
      <h2 className="mt-3 text-base font-semibold text-red-800">{title}</h2>
      <p className="mx-auto mt-1 max-w-md text-sm text-red-700">{message}</p>
      {onRetry && (
        <Button
          type="button"
          variant="outline"
          onClick={onRetry}
          className="mt-4 rounded-xl border-red-300 bg-white px-5 text-red-700 hover:bg-red-100"
        >
          Retry
        </Button>
      )}
    </section>
  );
}
