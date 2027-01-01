import { LogoMark } from "@/components/shared/logo";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

interface PageLoaderProps {
  /** Text shown under the brand mark while the page loads. */
  label?: string;
  /** Fill the available viewport height (used by the root loading file). */
  fullScreen?: boolean;
  className?: string;
}

/** Centered NestMate loading state with brand mark, spinner and skeleton bars. */
export function PageLoader({
  label = "Loading...",
  fullScreen = false,
  className,
}: PageLoaderProps) {
  return (
    <output
      aria-live="polite"
      aria-busy="true"
      className={cn(
        "flex flex-1 flex-col items-center justify-center gap-4 px-4 py-16 text-center",
        fullScreen && "min-h-screen",
        className,
      )}
    >
      <div className="relative">
        <LogoMark className="size-14 animate-pulse" />
        <Spinner
          aria-hidden="true"
          className="absolute -right-2 -bottom-2 size-5 rounded-full bg-[#eef4ef] p-0.5 text-[#176b5b]"
        />
      </div>
      <p className="text-sm font-medium text-[#40554d]">{label}</p>
      <div className="mt-1 w-full max-w-xs space-y-2">
        <Skeleton className="mx-auto h-2.5 w-3/4 rounded-full" />
        <Skeleton className="mx-auto h-2.5 w-1/2 rounded-full" />
      </div>
    </output>
  );
}
