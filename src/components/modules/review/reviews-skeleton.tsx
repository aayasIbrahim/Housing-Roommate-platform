import { Skeleton } from "@/components/ui/skeleton";

export function ReviewsSkeleton() {
  return (
    <div className="space-y-3" aria-busy="true">
      <span className="sr-only">Loading reviews…</span>
      {["a", "b", "c"].map((key) => (
        <Skeleton key={key} className="h-[118px] rounded-2xl" />
      ))}
    </div>
  );
}
