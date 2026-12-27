// Auth payload shapes sent to the backend's /auth endpoints.
// The validated payloads are inferred from the Zod schemas in
// "@/lib/validations/auth.validation" (which mirror the backend's
// auth.validation.ts), so types and validation rules stay in sync.
export type {
  ChangePasswordFormPayload,
  ChangePasswordPayload,
  ForgotPasswordPayload,
  GoogleLoginPayload,
  GoogleOAuthPayload,
  LoginPayload,
  RegisterPayload,
  RegistrationPayload,
  ResendOtpPayload,
  ResetPasswordFormPayload,
  ResetPasswordPayload,
  VerifyAccountPayload,
  VerifyEmailPayload,
} from "@/validations/auth.validation";

/**
 * Optional: the backend reads the refresh token from the httpOnly cookie
 * first and only falls back to the body, so callers normally omit this.
 * (The backend has no schema for this endpoint.)
 */
export interface RefreshTokenPayload {
  refreshToken?: string;
}
