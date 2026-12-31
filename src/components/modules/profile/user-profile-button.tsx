"use client";

import { UserRound } from "lucide-react";
import { useState } from "react";

import { UserProfileView } from "@/components/modules/profile/user-profile-view";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useProfileByUser } from "@/hooks";
import { getApiErrorMessage } from "@/lib/api-error";

/**
 * "View profile" trigger opening the public profile (GET /profiles/:userId)
 * in a dialog — e.g. from a listing's owner card. A 404 just means the user
 * has not set up profile fields yet.
 */
export function UserProfileButton({
  userId,
  label = "View profile",
  className,
}: {
  userId: string;
  label?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const { data, isPending, isError, error } = useProfileByUser(
    open ? userId : undefined,
  );
  const profile = data?.data;

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => setOpen(true)}
        className={className ?? "rounded-lg px-3"}
      >
        <UserRound aria-hidden="true" className="size-4" />
        {label}
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-2xl sm:max-w-xl">
          <DialogHeader>
            <DialogTitle className="normal-case tracking-normal">
              Profile
            </DialogTitle>
            <DialogDescription>
              Public profile details shared with other members.
            </DialogDescription>
          </DialogHeader>
          {isPending ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              Loading profile…
            </p>
          ) : isError || !profile ? (
            <p className="py-8 text-center text-sm text-red-600">
              {getApiErrorMessage(
                error,
                "This user has not set up a public profile yet.",
              )}
            </p>
          ) : (
            <UserProfileView profile={profile} />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
