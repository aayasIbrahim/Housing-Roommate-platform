import { z } from "zod";

const email = z
  .string({ error: "Email is required" })
  .trim()
  .toLowerCase()
  .email("Please provide a valid email address");

const password = z
  .string({ error: "Password is required" })
  .min(8, "Password must be at least 8 characters")
  .max(72, "Password must be at most 72 characters");

const otp = z
  .string({ error: "OTP is required" })
  .trim()
  .regex(/^\d{6}$/, "OTP must be a 6 digit number");

const optionalText = (max: number, message: string) =>
  z
    .string()
    .trim()
    .max(max, message)
    .transform((value) => (value === "" ? undefined : value))
    .optional();

export const registerSchema = z.object({
  firstName: z
    .string({ error: "First name is required" })
    .trim()
    .min(1, "First name is required")
    .max(100, "First name must be at most 100 characters"),
  middleName: optionalText(100, "Middle name must be at most 100 characters"),
  lastName: optionalText(100, "Last name must be at most 100 characters"),
  email,
  password,
  phone: optionalText(32, "Phone must be at most 32 characters"),
});

/** Form variant of registerSchema with a confirm field (UI only). */
export const registerFormSchema = registerSchema
  .extend({
    confirmPassword: z
      .string({ error: "Please confirm your password" })
      .min(1, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  email,
  password: z.string({ error: "Password is required" }).min(1),
});

export const verifyEmailSchema = z.object({
  email,
  otp,
});

export const resendOtpSchema = z.object({
  email,
});

export const forgotPasswordSchema = z.object({
  email,
});

export const resetPasswordSchema = z.object({
  email,
  otp,
  newPassword: password,
});


export const resetPasswordFormSchema = resetPasswordSchema
  .extend({
    confirmPassword: z
      .string({ error: "Please confirm your new password" })
      .min(1, "Please confirm your new password"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const changePasswordSchema = z.object({
  currentPassword: z
    .string({ error: "Current password is required" })
    .min(1),
  newPassword: password,
});

/** Form variant of changePasswordSchema with a confirm field (UI only, see above). */
export const changePasswordFormSchema = changePasswordSchema
  .extend({
    confirmNewPassword: z
      .string({ error: "Please confirm your new password" })
      .min(1, "Please confirm your new password"),
  })
  .refine((data) => data.newPassword === data.confirmNewPassword, {
    message: "Passwords do not match",
    path: ["confirmNewPassword"],
  });

export const googleLoginSchema = z.object({
  idToken: z.string({ error: "Google ID token is required" }).min(1),
});

// Payload types inferred from the schemas above. These are the exact shapes
// sent to the API in src/api/auth.api.ts (re-exported from "@/types").
export type RegisterPayload = z.infer<typeof registerSchema>;
export type RegistrationPayload = RegisterPayload;

export type LoginPayload = z.infer<typeof loginSchema>;

export type VerifyEmailPayload = z.infer<typeof verifyEmailSchema>;
export type VerifyAccountPayload = VerifyEmailPayload;

export type ResendOtpPayload = z.infer<typeof resendOtpSchema>;

export type ForgotPasswordPayload = z.infer<typeof forgotPasswordSchema>;

export type ResetPasswordPayload = z.infer<typeof resetPasswordSchema>;
export type ResetPasswordFormPayload = z.infer<
  typeof resetPasswordFormSchema
>;

export type ChangePasswordPayload = z.infer<typeof changePasswordSchema>;
export type ChangePasswordFormPayload = z.infer<
  typeof changePasswordFormSchema
>;

export type GoogleLoginPayload = z.infer<typeof googleLoginSchema>;
export type GoogleOAuthPayload = GoogleLoginPayload;
