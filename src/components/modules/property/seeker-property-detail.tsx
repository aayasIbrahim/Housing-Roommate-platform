"use client";

import { ArrowLeft, CalendarCheck, MessageSquare } from "lucide-react";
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
import { ListingStatus } from "@/types/admin.types";

/** Seeker-facing listing detail (/seeker/properties/:id). */
export function SeekerPropertyDetail({ id }: { id: string }) {
  const router = useRouter();
  const { data, isPending, isError, error } = useProperty(id);
  const { data: meData } = useGetMe();
  const [bookingOpen, setBookingOpen] = useState(false);
  const [messageOpen, setMessageOpen] = useState(false);

  const property = data?.data;
  // Booking/messaging is only for someone else's live listing (the backend
  // also rejects booking or messaging about your own property).
  const canBook =
    Boolean(property) &&
    property?.status === ListingStatus.PUBLISHED &&
    property?.ownerId !== meData?.data.id;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/seeker/properties"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#176b5b] hover:text-[#104c40] hover:underline"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Back to properties
        </Link>

        {canBook && (
          <div className="flex flex-wrap items-center gap-2">
            <FavoriteToggle
              propertyId={property.id}
              ownerId={property.ownerId}
              variant="button"
              className="rounded-xl px-5"
            />
            <ReportButton
              targets={{ propertyId: property?.id }}
              targetLabel={`“${property?.title}” listing`}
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

      {isPending ? (
        <AuthLoading label="Loading property…" />
      ) : isError || !property ? (
        <p className="text-sm text-red-600">
          {getApiErrorMessage(error, "Failed to load this property.")}
        </p>
      ) : (
        <>
          <PropertyDetailView property={property} />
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
                router.push("/seeker/bookings");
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
                router.push(`/seeker/messages/${conversationId}`);
              }}
            />
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
