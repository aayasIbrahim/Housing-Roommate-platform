import { Gender, type UserProfileDetails } from "@/types/profile.types";
import type { ProfileFormValues } from "@/validations/profile.validation";

export const GENDER_LABELS: Record<Gender, string> = {
  [Gender.MALE]: "Male",
  [Gender.FEMALE]: "Female",
  [Gender.OTHER]: "Other",
  [Gender.PREFER_NOT_TO_SAY]: "Prefer not to say",
};

/** Tri-state select options for the nullable boolean profile fields. */
export const BOOLEAN_SELECT_OPTIONS = [
  { value: "", label: "Not specified" },
  { value: "true", label: "Yes" },
  { value: "false", label: "No" },
] as const;

/** "Yes" / "No" / "—" for a nullable boolean on read-only views. */
export function formatNullableBoolean(value: boolean | null): string {
  return value === null ? "—" : value ? "Yes" : "No";
}

/** Profile row -> stringly form defaults (null profile = empty form). */
export function profileToFormValues(
  profile: UserProfileDetails | null,
): ProfileFormValues {
  const budget = (value: UserProfileDetails["budgetMin"]) =>
    value === null ? "" : String(value);
  const bool = (value: boolean | null) => (value === null ? "" : String(value));
  return {
    bio: profile?.bio ?? "",
    gender: profile?.gender ?? "",
    occupation: profile?.occupation ?? "",
    university: profile?.university ?? "",
    hasPets: bool(profile?.hasPets ?? null),
    isSmoker: bool(profile?.isSmoker ?? null),
    preferredPropertyType: profile?.preferredPropertyType ?? "",
    preferredCity: profile?.preferredCity ?? "",
    budgetMin: budget(profile?.budgetMin ?? null),
    budgetMax: budget(profile?.budgetMax ?? null),
    moveInDate: profile?.moveInDate ? profile.moveInDate.slice(0, 10) : "",
    languages: profile?.languages.join(", ") ?? "",
  };
}

/** "$500 – $900" style budget summary, or "—" when neither bound is set. */
export function formatBudgetRange(
  min: UserProfileDetails["budgetMin"],
  max: UserProfileDetails["budgetMax"],
): string {
  if (min === null && max === null) return "—";
  const fmt = (value: UserProfileDetails["budgetMin"]) =>
    value === null ? "…" : Number(value).toLocaleString("en-US");
  return `${fmt(min)} – ${fmt(max)}`;
}
