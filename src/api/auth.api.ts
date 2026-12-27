import apiClient from "@/lib/apiClient";
import type {
  ApiResponse,
  AuthResult,
  ChangePasswordPayload,
  ForgotPasswordPayload,
  GoogleLoginPayload,
  LoginPayload,
  MeUser,
  RefreshTokenPayload,
  RegisterPayload,
  ResendOtpPayload,
  ResetPasswordPayload,
  SafeUser,
  VerifyEmailPayload,
} from "@/types";

// Every function mirrors a route in the backend's
// src/app/module/auth/auth.route.ts (mounted at /api/v1/auth).
// Login-family endpoints set httpOnly accessToken/refreshToken cookies on
// the backend; the browser sends them back automatically because apiClient
// uses credentials: "include".

/** POST /auth/register — creates an unverified SEEKER; user must verify via OTP before login. */
export function userRegistration(payload: RegisterPayload) {
  return apiClient<ApiResponse<SafeUser>>("/auth/register", {
    method: "POST",
    body: payload,
  });
}
export const registerUser = userRegistration;

/** POST /auth/verify-email — verifies the OTP and logs the user in (sets cookies). */
export function verifyAccount(payload: VerifyEmailPayload) {
  return apiClient<ApiResponse<AuthResult>>("/auth/verify-email", {
    method: "POST",
    body: payload,
  });
}
export const verifyEmail = verifyAccount;

/** POST /auth/resend-otp — resends the verification OTP (60s cooldown on the backend). */
export function resendOtp(payload: ResendOtpPayload) {
  return apiClient<ApiResponse<null>>("/auth/resend-otp", {
    method: "POST",
    body: payload,
  });
}

/** POST /auth/login — email + password login (sets cookies). */
export function userLogin(payload: LoginPayload) {
  return apiClient<ApiResponse<AuthResult>>("/auth/login", {
    method: "POST",
    body: payload,
  });
}
export const loginUser = userLogin;

/** POST /auth/google — exchanges a Google ID token for a session (sets cookies). */
export function googleOAuth(payload: GoogleLoginPayload) {
  return apiClient<ApiResponse<AuthResult>>("/auth/google", {
    method: "POST",
    body: payload,
  });
}
export const googleLogin = googleOAuth;

/** POST /auth/refresh-token — rotates tokens; reads the refresh cookie, body is optional. */
export function refreshToken(payload?: RefreshTokenPayload) {
  return apiClient<ApiResponse<AuthResult>>("/auth/refresh-token", {
    method: "POST",
    body: payload ?? {},
  });
}

/** POST /auth/forgot-password — emails a reset OTP (generic response, even if the email is unknown). */
export function forgotPassword(payload: ForgotPasswordPayload) {
  return apiClient<ApiResponse<null>>("/auth/forgot-password", {
    method: "POST",
    body: payload,
  });
}

/** POST /auth/reset-password — sets a new password using the forgot-password OTP. */
export function resetPassword(payload: ResetPasswordPayload) {
  return apiClient<ApiResponse<null>>("/auth/reset-password", {
    method: "POST",
    body: payload,
  });
}

/** POST /auth/change-password — logged-in only; requires the current password. */
export function changePassword(payload: ChangePasswordPayload) {
  return apiClient<ApiResponse<null>>("/auth/change-password", {
    method: "POST",
    body: payload,
  });
}

/** POST /auth/logout — clears the auth cookies on the backend. */
export function userLogout() {
  return apiClient<ApiResponse<null>>("/auth/logout", { method: "POST" });
}
export const logoutUser = userLogout;

/** GET /auth/me — the current user, including their profile. */
export function getMe() {
  return apiClient<ApiResponse<MeUser>>("/auth/me");
}
export const getCurrentUser = getMe;
