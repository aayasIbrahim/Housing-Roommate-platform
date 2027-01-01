"use client";

import { ArrowLeft, CalendarCheck, LogIn, MessageSquare } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { AuthLoading } from "@/components/auth";
import { BookingForm } from "@/components/modules/booking/booking-form";
import { StartConversationForm } from "@/components/modules/conversation/start-conversation-form";
import { FavoriteToggle } from "@/components/modules/favorite/favorite-toggle";
import { ReportButton } from "@/components/modules/report/report-button";
import { PropertyDetailView } from "@/components/modules/property/property-detail-view";
import { PropertyReviewsSection } from "@/components/modules/review/property-reviews-section";
import { LinkButton } from "@/components/shared";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useGetMe, useProperty } from "@/hooks";
import { getApiErrorMessage } from "@/lib/api-error";
import { dashboardPathByRole } from "@/routes";
import { ListingStatus } from "@/types/admin.types";
import { Role } from "@/types/user.types";

interface PropertyDetailContentProps {
  id: string;
  /** Where the "Back to properties" link goes (public browse vs. seeker dashboard). */
  backHref: string;
  backLabel?: string;
  /**
   * Where to send the user back to after signing in from the guest call-to-action.
   * Defaults to the current page path.
   */
  loginRedirectPath?: string;
}

/**
 * Shared listing detail used by the public property route
 * (/properties/:id) and the seeker dashboard detail (/seeker/properties/:id).
 *
 * The backend's GET /properties/:id and GET /reviews/property/:propertyId
 * routes use `optionalAuth`, so guests can read a PUBLISHED listing and its
 * published reviews. Booking, messaging, favoriting and reporting still
 * require an account, so guests see a sign-in prompt instead of those actions.
 */
export function PropertyDetailContent({
  id,
  backHref,
  backLabel = "Back to properties",
  loginRedirectPath,
}: PropertyDetailContentProps) {
  const router = useRouter();
  const { data, isPending, isError, error } = useProperty(id);
  const { data: meData, isPending: mePending } = useGetMe();
  const [bookingOpen, setBookingOpen] = useState(false);
  const [messageOpen, setMessageOpen] = useState(false);

  const property = data?.data;
  const me = meData?.data;
  const isGuest = !mePending && !me;
  const loginHref = `/login?redirect=${encodeURIComponent(
    loginRedirectPath ?? `/properties/${id}`,
  )}`;

  // Booking/messaging is only for someone else's live listing (the backend
  // also rejects booking or messaging about your own property).
  const canInteract =
    Boolean(property) &&
    Boolean(me) &&
    (me?.role === Role.SEEKER || me?.role === Role.OWNER) &&
    property?.status === ListingStatus.PUBLISHED &&
    property?.ownerId !== me?.id;

  const dashboardBase = me ? dashboardPathByRole[me.role] : "";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#176b5b] hover:text-[#104c40] hover:underline"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          {backLabel}
        </Link>

        {canInteract && property && (
          <div className="flex flex-wrap items-center gap-2">
            <FavoriteToggle
              propertyId={property.id}
              ownerId={property.ownerId}
              variant="button"
              className="rounded-xl px-5"
            />
            <ReportButton
              targets={{ propertyId: property.id }}
              targetLabel={`“${property.title}” listing`}
              className="rounded-xl px-4 text-red-600 hover:text-red-700"
            />
            <Button
              type="button"
              variant="outline"
              onClick={() => setMessageOpen(true)}
              className="rounded-xl px-5"
            >
              <MessageSquare aria-hidden="true" className="size-4" />
              Message owner
            </Button>
            <Button
              type="button"
              onClick={() => setBookingOpen(true)}
              className="rounded-xl bg-[#176b5b] px-5 text-white hover:bg-[#12594c]"
            >
              <CalendarCheck aria-hidden="true" className="size-4" />
              Book this property
            </Button>
          </div>
        )}
      </div>

      {isGuest && property && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#dce5df] bg-[#e6f2ed]/60 p-4">
          <div>
            <p className="text-sm font-semibold text-[#172a25]">
              Want to contact this owner?
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Sign in or create a free account to message the owner, save
              favorites and send a booking request.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <LinkButton
              href={loginHref}
              size="sm"
              className="rounded-full px-5"
            >
              <LogIn aria-hidden="true" className="size-4" />
              Sign in
            </LinkButton>
            <LinkButton
              href="/register"
              variant="outline"
              size="sm"
              className="rounded-full border-[#b9d4c6] bg-white/70 px-5 text-[#172a25] hover:bg-white"
            >
              Create account
            </LinkButton>
          </div>
        </div>
      )}

      {isPending ? (
        <AuthLoading label="Loading property…" />
      ) : isError || !property ? (
        <p className="text-sm text-red-600">
          {getApiErrorMessage(error, "Failed to load this property.")}
        </p>
      ) : (
        <>
          <PropertyDetailView
            property={property}
            showOwnerProfile={Boolean(me)}
          />
          <PropertyReviewsSection
            propertyId={property.id}
            ownerId={property.ownerId}
          />
        </>
      )}

      {property && (
        <Dialog open={bookingOpen} onOpenChange={setBookingOpen}>
          <DialogContent className="max-h-[90vh] overflow-y-auto rounded-2xl sm:max-w-lg">
            <DialogHeader>
              <DialogTitle className="normal-case tracking-normal">
                Book this property
              </DialogTitle>
              <DialogDescription>
                Send a booking request to {property.owner.firstName} — the owner
                reviews and responds.
              </DialogDescription>
            </DialogHeader>
            <BookingForm
              property={property}
              onCancel={() => setBookingOpen(false)}
              onSuccess={() => {
                setBookingOpen(false);
                router.push(`${dashboardBase}/bookings`);
              }}
            />
          </DialogContent>
        </Dialog>
      )}

      {property && (
        <Dialog open={messageOpen} onOpenChange={setMessageOpen}>
          <DialogContent className="max-h-[90vh] overflow-y-auto rounded-2xl sm:max-w-lg">
            <DialogHeader>
              <DialogTitle className="normal-case tracking-normal">
                Message the owner
              </DialogTitle>
              <DialogDescription>
                Ask {property.owner.firstName} about “{property.title}” —
                reopening an existing conversation just continues it.
              </DialogDescription>
            </DialogHeader>
            <StartConversationForm
              property={property}
              onCancel={() => setMessageOpen(false)}
              onSuccess={(conversationId) => {
                setMessageOpen(false);
                router.push(`${dashboardBase}/messages/${conversationId}`);
              }}
            />
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
