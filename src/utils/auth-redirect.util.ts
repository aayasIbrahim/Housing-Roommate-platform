import { dashboardPathByRole } from "@/routes";
import type { Role } from "@/types";

export interface PostLoginUser {
  role: Role;
  needPasswordChange: boolean;
}

// Auth pages a `?redirect=` must never bounce back to (would loop).
const AUTH_PATHS = [
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
  "/verify-email",
] as const;

function isSafeRedirectPath(path: string): boolean {
  // Internal paths only: no protocol-relative ("//evil.com") or
  // backslash tricks, and no bouncing back to an auth page.
  if (!path.startsWith("/") || path.startsWith("//") || path.startsWith("/\\")) {
    return false;
  }
  const pathname = path.split(/[?#]/)[0];
  return !(AUTH_PATHS as readonly string[]).includes(pathname ?? "");
}

/**
 * Where to send a user right after login/verify:
 * 1. `/change-password` when the backend requires a password change,
 * 2. the `?redirect=` the guards attached (e.g. from `<AuthGuard />`),
 * 3. otherwise the user's role dashboard.
 */
export function resolvePostLoginPath(
  user: PostLoginUser,
  redirect?: string | null,
): string {
  if (user.needPasswordChange) return "/change-password";
  if (redirect && isSafeRedirectPath(redirect)) return redirect;
  return dashboardPathByRole[user.role];
}
