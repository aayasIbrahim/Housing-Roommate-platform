import { Skeleton } from "@/components/ui/skeleton";

export function SeekerBookingsSkeleton() {
  return (
    <div className="space-y-3" aria-busy="true">
      <span className="sr-only">Loading bookings…</span>
      {["a", "b", "c"].map((key) => (
        <Skeleton key={key} className="h-[96px] rounded-2xl" />
      ))}
    </div>
  );
}