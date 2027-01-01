import { Skeleton } from "@/components/ui/skeleton";

/** Content skeleton shown inside the marketing shell while a public page loads. */
export default function MarketingLoading() {
  return (
    <div className="flex flex-1 flex-col" aria-busy="true">
      <span className="sr-only">Loading page...</span>
      <section className="border-b border-[#dce5df] bg-[#eef4ef]">
        <div className="mx-auto w-full max-w-7xl space-y-4 px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <Skeleton className="h-6 w-36 rounded-full" />
          <Skeleton className="h-12 w-full max-w-xl rounded-xl" />
          <Skeleton className="h-12 w-3/4 max-w-lg rounded-xl" />
          <Skeleton className="h-5 w-full max-w-2xl rounded-lg" />
          <Skeleton className="h-5 w-2/3 max-w-xl rounded-lg" />
        </div>
      </section>
      <div className="mx-auto grid w-full max-w-7xl gap-4 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-3 lg:px-8">
        {["a", "b", "c", "d", "e", "f"].map((key) => (
          <Skeleton key={key} className="h-56 rounded-2xl" />
        ))}
      </div>
    </div>
  );
}
