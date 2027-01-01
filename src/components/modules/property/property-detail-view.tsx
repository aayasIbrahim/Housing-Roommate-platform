"use client";

import {
  Building2,
  CalendarCheck,
  Eye,
  Heart,
  MapPin,
  Star,
  Users,
} from "lucide-react";
import { useState } from "react";

import { UserProfileButton } from "@/components/modules/profile/user-profile-button";
import type { Property } from "@/types";

import { PropertyStatusBadge } from "./property-status-badge";
import {
  formatDecimal,
  formatPropertyDate,
  formatRentAmount,
  FURNISHING_LABELS,
  PROPERTY_TYPE_LABELS,
  RENTAL_PERIOD_LABELS,
} from "./property.shared";
import { propertyCoverImage } from "./property-card";

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-[#f4f8f5] px-3.5 py-3">
      <p className="text-[11px] font-semibold tracking-wider text-[#7c8c85] uppercase">
        {label}
      </p>
      <p className="mt-0.5 text-sm font-semibold text-[#263b35]">{value}</p>
    </div>
  );
}

/**
 * Read-only presentation of one listing (photo gallery, facts, amenities,
 * owner card), shared by the seeker detail page and the admin review dialog.
 */
export function PropertyDetailView({
  property,
  showOwnerProfile = true,
}: {
  property: Property;
  /** Hide the profile dialog trigger for guests (GET /profiles/:userId requires auth). */
  showOwnerProfile?: boolean;
}) {
  const cover = propertyCoverImage(property);
  const [selectedImageId, setSelectedImageId] = useState<string | null>(
    cover?.id ?? null,
  );
  const selected =
    property.images.find((image) => image.id === selectedImageId) ?? cover;

  const ownerName = [property.owner.firstName, property.owner.lastName]
    .filter(Boolean)
    .join(" ");
  const ownerInitials =
    `${property.owner.firstName?.[0] ?? ""}${property.owner.lastName?.[0] ?? ""}`
      .toUpperCase()
      .slice(0, 2) || "?";

  return (
    <div className="space-y-6">
      <div className="overflow-hidden rounded-2xl border border-[#dce5df] bg-[#e6f2ed]">
        {selected ? (
          // eslint-disable-next-line @next/next/no-img-element -- remote Cloudinary URLs, same as the avatar <img> in the dashboard header
          <img
            src={selected.url}
            alt={selected.altText ?? property.title}
            className="aspect-[16/9] w-full object-cover"
          />
        ) : (
          <span className="flex aspect-[16/9] w-full items-center justify-center text-[#9db8ab]">
            <Building2 aria-hidden="true" className="size-16" />
          </span>
        )}
      </div>

      {property.images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {property.images.map((image) => (
            <button
              key={image.id}
              type="button"
              onClick={() => setSelectedImageId(image.id)}
              aria-label={`View photo ${image.sortOrder + 1}`}
              aria-pressed={selected?.id === image.id}
              className={`shrink-0 overflow-hidden rounded-xl border-2 transition ${
                selected?.id === image.id
                  ? "border-[#176b5b]"
                  : "border-transparent opacity-70 hover:opacity-100"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- remote Cloudinary URLs */}
              <img
                src={image.url}
                alt={image.altText ?? ""}
                className="h-16 w-24 object-cover"
                loading="lazy"
              />
            </button>
          ))}
        </div>
      )}

      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-xl font-semibold tracking-tight text-[#172a25]">
            {property.title}
          </h2>
          <PropertyStatusBadge status={property.status} />
        </div>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
          <MapPin aria-hidden="true" className="size-4 shrink-0" />
          {property.addressLine}, {property.city}
          {property.region ? `, ${property.region}` : ""}
          {property.postalCode ? ` ${property.postalCode}` : ""} ·{" "}
          {property.countryCode}
        </p>
        <p className="mt-3 text-[15px] leading-7 whitespace-pre-line text-[#263b35]">
          {property.description}
        </p>
      </div>

      <div>
        <p className="text-2xl font-bold text-[#176b5b]">
          {formatRentAmount(property.rentAmount, property.currency)}
          <span className="text-sm font-medium text-muted-foreground">
            {" "}
            / {RENTAL_PERIOD_LABELS[property.rentalPeriod]}
          </span>
        </p>
        <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <Eye aria-hidden="true" className="size-3.5" />{" "}
            {property.viewsCount} views
          </span>
          <span className="inline-flex items-center gap-1">
            <Heart aria-hidden="true" className="size-3.5" />{" "}
            {property._count.favorites} favorites
          </span>
          <span className="inline-flex items-center gap-1">
            <CalendarCheck aria-hidden="true" className="size-3.5" />{" "}
            {property._count.bookings} bookings
          </span>
          <span className="inline-flex items-center gap-1">
            <Star aria-hidden="true" className="size-3.5" />{" "}
            {property._count.reviews} reviews
          </span>
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Fact
          label="Type"
          value={PROPERTY_TYPE_LABELS[property.propertyType]}
        />
        <Fact
          label="Furnishing"
          value={
            property.furnishing
              ? FURNISHING_LABELS[property.furnishing]
              : "Not specified"
          }
        />
        <Fact label="Bedrooms" value={`${property.bedrooms}`} />
        <Fact label="Bathrooms" value={formatDecimal(property.bathrooms)} />
        <Fact label="Max occupants" value={`${property.maxOccupants}`} />
        <Fact
          label="Security deposit"
          value={
            property.securityDeposit
              ? formatRentAmount(property.securityDeposit, property.currency)
              : "None"
          }
        />
        <Fact
          label="Minimum stay"
          value={
            property.minimumStay ? `${property.minimumStay} days` : "No minimum"
          }
        />
        <Fact
          label="Available from"
          value={formatPropertyDate(property.availableFrom)}
        />
      </div>

      {property.amenities.length > 0 && (
        <div>
          <h3 className="text-xs font-semibold tracking-widest text-[#7c8c85] uppercase">
            Amenities
          </h3>
          <ul className="mt-2 flex flex-wrap gap-2">
            {property.amenities.map((amenity) => (
              <li
                key={amenity}
                className="rounded-full bg-[#e6f2ed] px-3 py-1 text-xs font-medium text-[#176b5b]"
              >
                {amenity}
              </li>
            ))}
          </ul>
        </div>
      )}

      {property.houseRules && (
        <div>
          <h3 className="text-xs font-semibold tracking-widest text-[#7c8c85] uppercase">
            House rules
          </h3>
          <p className="mt-2 text-sm leading-6 whitespace-pre-line text-[#263b35]">
            {property.houseRules}
          </p>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-[#dce5df] bg-white p-4">
        {property.owner.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- remote avatar URLs, same as the dashboard header
          <img
            src={property.owner.imageUrl}
            alt=""
            className="size-11 rounded-full object-cover"
          />
        ) : (
          <span className="flex size-11 items-center justify-center rounded-full bg-[#e6f2ed] text-sm font-semibold text-[#176b5b]">
            {ownerInitials}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-[#172a25]">
            Listed by {ownerName || property.owner.email}
          </p>
          <p className="text-xs text-muted-foreground">Property owner</p>
        </div>
        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
          <Users aria-hidden="true" className="size-3.5" />
          Up to {property.maxOccupants} occupant
          {property.maxOccupants === 1 ? "" : "s"}
        </span>
        {showOwnerProfile && (
          <UserProfileButton
            userId={property.ownerId}
            className="rounded-lg px-3"
          />
        )}
      </div>

      {property.rejectionReason && (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          Rejected: {property.rejectionReason}
        </p>
      )}
    </div>
  );
}
