"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";

import { AccessDenied } from "@/components/auth/access-denied";
import { AuthLoading } from "@/components/auth/auth-loading";
import { useGetMe } from "@/hooks";
import { dashboardPathByRole } from "@/routes";
import { Role, UserStatus, type User } from "@/types";

const CHANGE_PASSWORD_PATH = "/change-password";

interface RoleGuardProps {
  children: ReactNode;
  /** Role(s) allowed to see this content, e.g. `Role.ADMIN` or `[Role.ADMIN, Role.OWNER]`. */
  allowedRoles: Role | readonly Role[];
  /**
   * Shown when the signed-in user's role is not allowed.
   * Defaults to `<AccessDenied />` pointing at the user's own dashboard.
   */
  fallback?: ReactNode;
  /** Shown while the session is loading. Defaults to `<AuthLoading />`. */
  loadingFallback?: ReactNode;
  /** Where unauthenticated users are sent. Defaults to `/login`. */
  redirectTo?: string;
}

function friendlyRoles(roles: readonly Role[]): string {
  const names = roles.map(
    (role) => role.charAt(0) + role.slice(1).toLowerCase(),
  );
  return names.length > 1
    ? `${names.slice(0, -1).join(", ")} or ${names[names.length - 1]}`
    : (names[0] ?? "authorized");
}

/**
 * `<AuthGuard />` plus a role check: guests are redirected to login
 * (with `?redirect=` back to this page), users who must change their
 * password are sent to `/change-password`, and signed-in users with a
 * disallowed role (or a blocked/deleted account) see `<AccessDenied />`
 * instead of being silently bounced elsewhere.
 */
export function RoleGuard({
  children,
  allowedRoles,
  fallback,
  loadingFallback,
  redirectTo = "/login",
}: RoleGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { data, isPending } = useGetMe();

  const user: User | undefined = data?.data;
  const roles = (
    Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles]
  ) as readonly Role[];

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

  if (!roles.includes(user.role)) {
    return (
      fallback ?? (
        <AccessDenied
          description={`This page is only for ${friendlyRoles(roles)} accounts. Your account role is ${user.role.charAt(0)}${user.role.slice(1).toLowerCase()}.`}
          primaryHref={dashboardPathByRole[user.role]}
          primaryLabel="Go to my dashboard"
        />
      )
    );
  }

  return <>{children}</>;
}

export default RoleGuard;
