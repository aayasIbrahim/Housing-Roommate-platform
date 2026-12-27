"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";

import { AuthLoading } from "@/components/auth/auth-loading";
import { useGetMe } from "@/hooks";
import { dashboardPathByRole } from "@/routes";

const CHANGE_PASSWORD_PATH = "/change-password";

interface GuestOnlyGuardProps {
  children: ReactNode;
  /**
   * Where signed-in users are sent instead of their role dashboard
   * (e.g. `"/"`). Users who must change their password always go to
   * `/change-password` first.
   */
  redirectTo?: string;
  /** Shown while the session is loading. Defaults to `<AuthLoading />`. */
  loadingFallback?: ReactNode;
}

/**
 * Inverse of `<AuthGuard />`, for login/register/forgot-password pages:
 * guests see the page, while signed-in users are redirected to their
 * role dashboard (`dashboardPathByRole`) — or to `/change-password`
 * when `needPasswordChange` is set.
 */
export function GuestOnlyGuard({
  children,
  redirectTo,
  loadingFallback,
}: GuestOnlyGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { data, isPending } = useGetMe();

  const user = data?.data;

  const target = user
    ? user.needPasswordChange
      ? CHANGE_PASSWORD_PATH
      : (redirectTo ?? dashboardPathByRole[user.role])
    : null;

  const isAlreadyThere = target !== null && target === pathname;

  useEffect(() => {
    if (isPending || !target || isAlreadyThere) return;
    router.replace(target);
  }, [isPending, target, isAlreadyThere, router]);

  if (isPending) return loadingFallback ?? <AuthLoading />;

  if (target && !isAlreadyThere) {
    return <AuthLoading label="Redirecting…" />;
  }

  return <>{children}</>;
}

export default GuestOnlyGuard;
