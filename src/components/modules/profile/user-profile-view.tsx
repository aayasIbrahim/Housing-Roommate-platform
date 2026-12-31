import { GraduationCap, Languages, Mail, MapPin, Phone } from "lucide-react";

import {
  formatBudgetRange,
  formatNullableBoolean,
  GENDER_LABELS,
} from "@/components/modules/profile/profile.shared";
import {
  formatPropertyDate,
  PROPERTY_TYPE_LABELS,
} from "@/components/modules/property/property.shared";
import { AdminStatusBadge } from "@/components/admin/admin-status-badge";
import type { UserProfileDetails } from "@/types/profile.types";

function Fact({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
        {label}
      </p>
      <div className="mt-0.5 text-sm text-[#263b35]">{children}</div>
    </div>
  );
}

/**
 * Read-only public profile (GET /profiles/:userId): the account summary plus
 * bio/preferences as any signed-in user sees them (e.g. a seeker viewing an
 * owner's profile, or the admin profiles list detail).
 */
export function UserProfileView({ profile }: { profile: UserProfileDetails }) {
  const user = profile.user;
  const fullName = [user.firstName, user.lastName].filter(Boolean).join(" ");

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-4">
        {user.imageUrl ? (
          <img
            src={user.imageUrl}
            alt=""
            className="size-16 shrink-0 rounded-full object-cover"
          />
        ) : (
          <span
            aria-hidden="true"
            className="flex size-16 shrink-0 items-center justify-center rounded-full bg-[#176b5b] text-xl font-semibold text-white"
          >
            {(user.firstName?.charAt(0) ?? "") +
              (user.lastName?.charAt(0) ?? "") || user.email.charAt(0)}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-base font-semibold text-[#172a25]">
              {fullName || user.email}
            </p>
            <AdminStatusBadge status={user.role} />
            <AdminStatusBadge status={user.status} />
          </div>
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <Mail aria-hidden="true" className="size-3.5" /> {user.email}
            </span>
            {user.phone && (
              <span className="inline-flex items-center gap-1">
                <Phone aria-hidden="true" className="size-3.5" /> {user.phone}
              </span>
            )}
            <span>Member since {formatPropertyDate(profile.createdAt)}</span>
          </p>
        </div>
      </div>

      {profile.bio && (
        <p className="rounded-xl bg-[#f4f8f5] px-4 py-3 text-sm leading-6 whitespace-pre-wrap text-[#263b35]">
          {profile.bio}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <Fact label="Occupation">{profile.occupation ?? "—"}</Fact>
        <Fact label="University">
          {profile.university ? (
            <span className="inline-flex items-center gap-1">
              <GraduationCap
                aria-hidden="true"
                className="size-4 shrink-0 text-[#176b5b]"
              />
              {profile.university}
            </span>
          ) : (
            "—"
          )}
        </Fact>
        <Fact label="Gender">
          {profile.gender ? GENDER_LABELS[profile.gender] : "—"}
        </Fact>
        <Fact label="Preferred city">
          {profile.preferredCity ? (
            <span className="inline-flex items-center gap-1">
              <MapPin
                aria-hidden="true"
                className="size-4 shrink-0 text-[#176b5b]"
              />
              {profile.preferredCity}
            </span>
          ) : (
            "—"
          )}
        </Fact>
        <Fact label="Has pets">{formatNullableBoolean(profile.hasPets)}</Fact>
        <Fact label="Smoker">{formatNullableBoolean(profile.isSmoker)}</Fact>
        <Fact label="Preferred property type">
          {profile.preferredPropertyType
            ? PROPERTY_TYPE_LABELS[profile.preferredPropertyType]
            : "—"}
        </Fact>
        <Fact label="Move-in">
          {profile.moveInDate ? formatPropertyDate(profile.moveInDate) : "—"}
        </Fact>
        <Fact label="Budget">
          {formatBudgetRange(profile.budgetMin, profile.budgetMax)}
        </Fact>
        <Fact label="Languages">
          {profile.languages.length > 0 ? (
            <span className="inline-flex flex-wrap items-center gap-1.5">
              <Languages
                aria-hidden="true"
                className="size-4 shrink-0 text-[#176b5b]"
              />
              {profile.languages.map((language) => (
                <span
                  key={language}
                  className="rounded-full bg-[#e6f2ed] px-2.5 py-0.5 text-xs font-medium text-[#176b5b]"
                >
                  {language}
                </span>
              ))}
            </span>
          ) : (
            "—"
          )}
        </Fact>
      </div>
    </div>
  );
}
