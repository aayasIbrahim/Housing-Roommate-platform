export enum Role {
  ADMIN = "ADMIN",
  SEEKER = "SEEKER",
  OWNER = "OWNER",
}

export enum UserStatus {
  ACTIVE = "ACTIVE",
  BLOCKED = "BLOCKED",
  DELETED = "DELETED",
}

export enum AuthProvider {
  CREDENTIAL = "CREDENTIAL",
  GOOGLE = "GOOGLE",
}
export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResult {
  user: User;
  tokens: AuthTokens;
}

export interface User {
  id: string;
  email: string;
  firstName: string;
  middleName: string | null;
  lastName: string | null;
  phone: string | null;
  imageUrl: string | null;
  role: Role;
  status: UserStatus;
  emailVerified: boolean;
  emailVerifiedAt: string | null;
  authProvider: AuthProvider;
  needPasswordChange: boolean;
  createdAt: string;
  updatedAt: string;
  profile?: UserProfile | null;
}

export interface UserProfile {
  id: string;
  userId: string;
  bio: string | null;
  gender: "MALE" | "FEMALE" | "OTHER" | "PREFER_NOT_TO_SAY" | null;
  occupation: string | null;
  university: string | null;
  hasPets: boolean | null;
  isSmoker: boolean | null;
  preferredPropertyType: string | null;
  preferredCity: string | null;
  budgetMin: number | string | null;
  budgetMax: number | string | null;
  moveInDate: string | null;
  languages: string[];
  createdAt: string;
  updatedAt: string;
}

