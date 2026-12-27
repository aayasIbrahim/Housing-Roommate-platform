"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";

import { AccessDenied } from "@/components/auth/access-denied";
import { AuthLoading } from "@/components/auth/auth-loading";
import { useGetMe } from "@/hooks";
import { UserStatus } from "@/types";

const CHANGE_PASSWORD_PATH = "/change-password";

interface AuthGuardProps {
  children: ReactNode;
  /** Where unauthenticated users are sent. Defaults to `/login`. */
  redirectTo?: string;
  /** Shown while the session is loading. Defaults to `<AuthLoading />`. */
  loadingFallback?: ReactNode;
}

/**
 * Protects a page/section from guests: shows `<AuthLoading />` while
 * `useGetMe` resolves, redirects guests to login (keeping the current
 * path in `?redirect=`), and sends users who must change their password
 * to `/change-password`. Blocked/deleted accounts see `<AccessDenied />`.
 */
export function AuthGuard({
  children,
  redirectTo = "/login",
  loadingFallback,
}: AuthGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { data, isPending } = useGetMe();

  const user = data?.data;

  useEffect(() => {
    if (isPending) return;

    if (!user) {
      const target =
        pathname && pathname !== redirectTo
          ? `${redirectTo}?redirect=${encodeURIComponent(pathname)}`
          : redirectTo;
      router.replace(target);
      return;
    }

    if (user.needPasswordChange && pathname !== CHANGE_PASSWORD_PATH) {
      router.replace(CHANGE_PASSWORD_PATH);
    }
  }, [isPending, user, pathname, redirectTo, router]);

  if (isPending) return loadingFallback ?? <AuthLoading />;

  if (!user) return <AuthLoading label="Redirecting to login…" />;

  if (user.needPasswordChange && pathname !== CHANGE_PASSWORD_PATH) {
    return <AuthLoading label="Redirecting…" />;
  }

  if (user.status !== UserStatus.ACTIVE) {
    return (
      <AccessDenied
        title="Account unavailable"
        description={
          user.status === UserStatus.BLOCKED
            ? "Your account has been blocked. Please contact support for help."
            : "This account is no longer available. Please contact support for help."
        }
      />
    );
  }

  return <>{children}</>;
}

export default AuthGuard;
