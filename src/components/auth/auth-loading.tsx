"use client";

import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

interface AuthLoadingProps {
  /** Text shown under the spinner while the session is being checked. */
  label?: string;
  /** Stretch to the full viewport height instead of the content height. */
  fullScreen?: boolean;
  className?: string;
}

/**
 * Shown by the auth guards while `useGetMe` is resolving
 * (and briefly while a redirect is in flight), so protected
 * content never flashes before the session is known.
 */
export function AuthLoading({
  label = "Checking your session…",
  fullScreen = false,
  className,
}: AuthLoadingProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex flex-col items-center justify-center gap-3 px-4 py-16 text-center",
        fullScreen && "min-h-screen",
        className,
      )}
    >
      <Spinner className="size-8 text-[#176b5b]" />
      <p className="text-sm text-muted-foreground">{label}</p>
    </div>
  );
}

export default AuthLoading;
