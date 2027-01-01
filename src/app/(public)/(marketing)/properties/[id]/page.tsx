import type { Metadata } from "next";

import { PublicPropertyDetail } from "@/components/marketing";

// The detail view is auth-aware and fetches from the client, so it has no
// useful static shell; render per-request instead of blocking prerender.
export const instant = false;

export const metadata: Metadata = {
  title: "Property Details",
  description:
    "View photos, rent, amenities and reviews for a published NestMate listing.",
};

export default async function PublicPropertyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <section className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <PublicPropertyDetail id={id} />
    </section>
  );
}
