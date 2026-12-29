import { Bath, BedDouble, Building2, MapPin, Users } from "lucide-react";
import Link from "next/link";

import type { Property } from "@/types";

import { PropertyStatusBadge } from "./property-status-badge";
import {
  formatDecimal,
  formatRentAmount,
  PROPERTY_TYPE_LABELS,
  RENTAL_PERIOD_LABELS,
} from "./property.shared";

/** Cover photo: the flagged primary image, else the first one. */
export function propertyCoverImage(property: Property) {
  return property.images.find((image) => image.isPrimary) ?? property.images[0];
}

interface PropertyCardProps {
  property: Property;
  /** Where the card links to (seeker detail / owner edit / null = no link). */
  href?: string;
  showStatus?: boolean;
}

/** Listing card shared by the seeker browse grid and the owner/admin lists. */
export function PropertyCard({
  property,
  href,
  showStatus = false,
}: PropertyCardProps) {
  const cover = propertyCoverImage(property);

  const content = (
    <>
      <div className="relative aspect-[16/10] overflow-hidden bg-[#e6f2ed]">
        {cover ? (
          // eslint-disable-next-line @next/next/no-img-element -- remote Cloudinary URLs, same as the avatar <img> in the dashboard header
          <img
            src={cover.url}
            alt={cover.altText ?? property.title}
            className="size-full object-cover"
            loading="lazy"
          />
        ) : (
          <span className="flex size-full items-center justify-center text-[#9db8ab]">
            <Building2 aria-hidden="true" className="size-12" />
          </span>
        )}
        <span className="absolute top-3 left-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-[#176b5b]">
          {PROPERTY_TYPE_LABELS[property.propertyType]}
        </span>
        {showStatus && (
          <span className="absolute top-3 right-3">
            <PropertyStatusBadge status={property.status} />
          </span>
        )}
      </div>

      <div className="space-y-2 p-4">
        <h3 className="truncate text-sm font-semibold text-[#172a25]">
          {property.title}
        </h3>
        <p className="flex items-center gap-1 truncate text-xs text-muted-foreground">
          <MapPin aria-hidden="true" className="size-3.5 shrink-0" />
          {property.addressLine}, {property.city}
          {property.region ? `, ${property.region}` : ""}
        </p>
        <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#40554d]">
          <span className="inline-flex items-center gap-1">
            <BedDouble aria-hidden="true" className="size-3.5" />
            {property.bedrooms} bed{property.bedrooms === 1 ? "" : "s"}
          </span>
          <span className="inline-flex items-center gap-1">
            <Bath aria-hidden="true" className="size-3.5" />
            {formatDecimal(property.bathrooms)} bath
          </span>
          <span className="inline-flex items-center gap-1">
            <Users aria-hidden="true" className="size-3.5" />
            Up to {property.maxOccupants}
          </span>
        </p>
        <p className="pt-1 text-base font-bold text-[#176b5b]">
          {formatRentAmount(property.rentAmount, property.currency)}
          <span className="text-xs font-medium text-muted-foreground">
            {" "}
            / {RENTAL_PERIOD_LABELS[property.rentalPeriod]}
          </span>
        </p>
      </div>
    </>
  );

  const className =
    "block overflow-hidden rounded-2xl border border-[#dce5df] bg-white shadow-sm shadow-[#153b2f]/5 transition-shadow hover:shadow-md hover:shadow-[#153b2f]/10";

  return href ? (
    <Link href={href} className={className}>
      {content}
    </Link>
  ) : (
    <article className={className}>{content}</article>
  );
}
