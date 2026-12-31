"use client";

import { Camera, Trash2 } from "lucide-react";
import { useRef, useState } from "react";

import { AdminStatusBadge } from "@/components/admin/admin-status-badge";
import { AccountForm } from "@/components/modules/profile/account-form";
import { ProfileForm } from "@/components/modules/profile/profile-form";
import { formatPropertyDate } from "@/components/modules/property/property.shared";
import { toastError } from "@/components/modules/owner-application/owner-application.shared";
import { InlineConfirm, ListErrorState, PageHeader } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import {
  useDeleteMyProfile,
  useGetMe,
  useMyProfile,
  useRemoveProfileImage,
  useUploadProfileImage,
} from "@/hooks";
import { getApiErrorMessage } from "@/lib/api-error";
import {
  PROPERTY_IMAGE_ACCEPT,
  validatePropertyImages,
} from "@/utils/property-image.util";

function isNotFound(error: unknown): boolean {
  if (typeof error !== "object" || error === null) return false;
  const e = error as { statusCode?: number; status?: number };
  return e.statusCode === 404 || e.status === 404;
}

function SectionCard({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-[#dce5df] bg-white p-5 shadow-sm shadow-[#153b2f]/5 sm:p-6">
      <h2 className="text-base font-semibold text-[#172a25]">{title}</h2>
      {description && (
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      )}
      <div className="mt-5">{children}</div>
    </section>
  );
}

/**
 * The signed-in user's profile page (seeker / owner / admin): account basics
 * + avatar (PATCH/POST/DELETE /users/me…) and profile preferences
 * (GET/PUT/DELETE /profiles/me). A 404 from /profiles/me (no row yet, or
 * just deleted) renders an empty form instead of an error.
 */
export function MyProfilePage() {
  const { data: meData, isPending: isMePending } = useGetMe();
  const user = meData?.data;
  const {
    data: profileData,
    isPending: isProfilePending,
    isError: isProfileError,
    error: profileError,
    refetch: refetchProfile,
  } = useMyProfile();
  const profile = profileData?.data ?? null;
  const profileMissing = isProfileError && isNotFound(profileError);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const { mutate: uploadImage, isPending: isUploading } =
    useUploadProfileImage();
  const { mutate: removeImage, isPending: isRemoving } =
    useRemoveProfileImage();
  const [confirmingRemoveImage, setConfirmingRemoveImage] = useState(false);
  const [confirmingDeleteProfile, setConfirmingDeleteProfile] = useState(false);
  const { mutate: deleteProfile, isPending: isDeletingProfile } =
    useDeleteMyProfile();

  function handleImageSelected(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const message = validatePropertyImages([file]);
    if (message) {
      toast.add({
        title: "Image not accepted",
        description: message,
        type: "error",
      });
      return;
    }
    uploadImage(file, {
      onSuccess: () =>
        toast.add({ title: "Profile photo updated", type: "success" }),
      onError: (err) => toastError(err, "Failed to upload the profile photo."),
    });
  }

  function handleRemoveImage() {
    if (isRemoving) return;
    removeImage(undefined, {
      onSuccess: () => {
        toast.add({ title: "Profile photo removed", type: "success" });
        setConfirmingRemoveImage(false);
      },
      onError: (err) => toastError(err, "Failed to remove the profile photo."),
    });
  }

  function handleDeleteProfile() {
    if (isDeletingProfile) return;
    deleteProfile(undefined, {
      onSuccess: () => {
        toast.add({
          title: "Profile deleted",
          description: "Your profile fields were cleared — your account stays.",
          type: "success",
        });
        setConfirmingDeleteProfile(false);
      },
      onError: (err) => toastError(err, "Failed to delete your profile."),
    });
  }

  if (isMePending || isProfilePending) {
    return (
      <div className="space-y-6" aria-busy="true">
        <span className="sr-only">Loading your profile…</span>
        <Skeleton className="h-28 rounded-2xl" />
        <Skeleton className="h-72 rounded-2xl" />
        <Skeleton className="h-96 rounded-2xl" />
      </div>
    );
  }

  if (!user) {
    return (
      <ListErrorState
        title="Failed to load your profile"
        message="We could not load your account. Please sign in again."
        onRetry={() => window.location.reload()}
      />
    );
  }

  if (isProfileError && !profileMissing) {
    return (
      <ListErrorState
        title="Failed to load your profile"
        message={getApiErrorMessage(
          profileError,
          "Failed to load your profile.",
        )}
        onRetry={() => void refetchProfile()}
      />
    );
  }

  const fullName =
    [user.firstName, user.middleName, user.lastName]
      .filter(Boolean)
      .join(" ") || user.email;
  const initials =
    `${user.firstName?.charAt(0) ?? ""}${user.lastName?.charAt(0) ?? ""}` ||
    user.email.charAt(0);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Account"
        title="My Profile"
        description="Your account basics (name, phone, photo) and the profile other members see — bio, preferences and budget."
      />

      {/* Header card */}
      <section className="flex flex-wrap items-center gap-5 rounded-2xl border border-[#dce5df] bg-white p-5 shadow-sm shadow-[#153b2f]/5 sm:p-6">
        <div className="relative shrink-0">
          {user.imageUrl ? (
            <img
              src={user.imageUrl}
              alt=""
              className="size-20 rounded-full object-cover"
            />
          ) : (
            <span
              aria-hidden="true"
              className="flex size-20 items-center justify-center rounded-full bg-[#176b5b] text-2xl font-semibold text-white"
            >
              {initials.toUpperCase()}
            </span>
          )}
          <button
            type="button"
            aria-label="Change profile photo"
            title="Change profile photo"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="absolute right-0 bottom-0 flex size-7 items-center justify-center rounded-full bg-[#176b5b] text-white shadow-sm transition-colors hover:bg-[#12594c] disabled:opacity-60"
          >
            {isUploading ? (
              <Spinner />
            ) : (
              <Camera aria-hidden="true" className="size-4" />
            )}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept={PROPERTY_IMAGE_ACCEPT}
            className="hidden"
            onChange={handleImageSelected}
          />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-semibold text-[#172a25]">{fullName}</h2>
            <AdminStatusBadge status={user.role} />
            <AdminStatusBadge status={user.status} />
            {user.emailVerified && (
              <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                Email verified
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            {user.email}
            {user.phone ? ` · ${user.phone}` : ""}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Member since {formatPropertyDate(user.createdAt)}
            {profile
              ? ` · Profile updated ${formatPropertyDate(profile.updatedAt)}`
              : " · No profile fields saved yet"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={isUploading}
            onClick={() => fileInputRef.current?.click()}
            className="rounded-xl px-4"
          >
            {isUploading ? (
              <>
                <Spinner /> Uploading…
              </>
            ) : (
              <>
                <Camera aria-hidden="true" className="size-4" />
                Change photo
              </>
            )}
          </Button>
          {user.imageUrl &&
            (confirmingRemoveImage ? (
              <InlineConfirm
                message="Remove your profile photo?"
                confirmLabel="Yes, remove"
                busy={isRemoving}
                onConfirm={handleRemoveImage}
                onCancel={() => setConfirmingRemoveImage(false)}
              />
            ) : (
              <Button
                type="button"
                variant="ghost"
                disabled={isRemoving}
                onClick={() => setConfirmingRemoveImage(true)}
                className="rounded-xl px-4 text-red-600 hover:bg-red-50 hover:text-red-700"
              >
                <Trash2 aria-hidden="true" className="size-4" />
                Remove photo
              </Button>
            ))}
        </div>
      </section>

      <SectionCard
        title="Account information"
        description="Name and phone on your NestMate account. Email changes go through the account security flow."
      >
        {/* Remount after each save so fields reflect the fresh `me` cache. */}
        <AccountForm key={`${user.id}-${user.updatedAt}`} user={user} />
      </SectionCard>

      <SectionCard
        title="Profile & preferences"
        description="What other members see on your public profile. Blank fields clear the stored value when you save."
      >
        <ProfileForm
          key={profile ? `${profile.id}-${profile.updatedAt}` : "empty"}
          profile={profile}
        />
      </SectionCard>

      <SectionCard
        title="Delete profile"
        description="Removes your bio and preference fields. Your account, listings and bookings are not affected."
      >
        {confirmingDeleteProfile ? (
          <InlineConfirm
            message="Delete your profile fields permanently?"
            confirmLabel="Yes, delete"
            busy={isDeletingProfile}
            onConfirm={handleDeleteProfile}
            onCancel={() => setConfirmingDeleteProfile(false)}
          />
        ) : (
          <Button
            type="button"
            variant="outline"
            disabled={isDeletingProfile || profileMissing}
            onClick={() => setConfirmingDeleteProfile(true)}
            className="rounded-xl px-4 text-red-600 hover:text-red-700"
          >
            <Trash2 aria-hidden="true" className="size-4" />
            Delete my profile
          </Button>
        )}
        {profileMissing && (
          <p className="mt-2 text-xs text-muted-foreground">
            You do not have a saved profile right now.
          </p>
        )}
      </SectionCard>
    </div>
  );
}
