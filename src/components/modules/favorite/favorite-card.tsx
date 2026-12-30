import {
  Bath,
  BedDouble,
  Building2,
  Heart,
  MapPin,
  Star,
  Users,
} from "lucide-react";
import Link from "next/link";

import { FavoriteToggle } from "@/components/modules/favorite/favorite-toggle";
import {
  formatFavoritedDate,
  getFavoriteUserName,
} from "@/components/modules/favorite/favorite.shared";
import {
  formatDecimal,
  formatPropertyDate,
  formatRentAmount,
  PROPERTY_TYPE_LABELS,
  RENTAL_PERIOD_LABELS,
} from "@/components/modules/property/property.shared";
import { PropertyStatusBadge } from "@/components/modules/property/property-status-badge";
import type { Favorite } from "@/types";

/**
 * One favorited property (trimmed `FavoriteProperty` shape) as a browse-style
 * card. The heart toggle overlays the cover; the title links to the seeker
 * detail page when `href` is given (owners have no public detail route).
 */
export function FavoriteCard({
  favorite,
  href,
}: {
  favorite: Favorite;
  href?: string;
}) {
  const property = favorite.property;
  const cover =
    property.images.find((image) => image.isPrimary) ?? property.images[0];
  const ownerName = getFavoriteUserName(property.owner);

  const content = (
    <>
      <div className="relative aspect-[16/10] overflow-hidden bg-[#e6f2ed]">
        {cover ? (
          // eslint-disable-next-line @next/next/no-img-element -- remote Cloudinary URLs, same as the property cards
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
        <span className="absolute top-3 right-3">
          <PropertyStatusBadge status={property.status} />
        </span>
      </div>

      <div className="space-y-2 p-4">
        <h3 className="truncate text-sm font-semibold text-[#172a25]">
          {property.title}
        </h3>
        <p className="flex items-center gap-1 truncate text-xs text-muted-foreground">
          <MapPin aria-hidden="true" className="size-3.5 shrink-0" />
          {property.city}
          {property.region ? `, ${property.region}` : ""}
          {property.availableFrom
            ? ` · available ${formatPropertyDate(property.availableFrom)}`
            : ""}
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
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[#eef3f0] pt-3 text-xs text-muted-foreground">
          <span>Owner: {ownerName || "—"}</span>
          <span className="inline-flex items-center gap-1">
            <Heart aria-hidden="true" className="size-3.5" />
            {property._count.favorites}
          </span>
          <span className="inline-flex items-center gap-1">
            <Star aria-hidden="true" className="size-3.5" />
            {property._count.reviews} review
            {property._count.reviews === 1 ? "" : "s"}
          </span>
          <span>Favorited {formatFavoritedDate(favorite.createdAt)}</span>
        </p>
      </div>
    </>
  );

  const className =
    "block overflow-hidden rounded-2xl border border-[#dce5df] bg-white shadow-sm shadow-[#153b2f]/5";

  return (
    <div className="relative">
      {href ? (
        <Link
          href={href}
          className={`${className} transition-shadow hover:shadow-md hover:shadow-[#153b2f]/10`}
        >
          {content}
        </Link>
      ) : (
        <article className={className}>{content}</article>
      )}
      <span className="absolute top-16 right-3 z-10">
        <FavoriteToggle propertyId={property.id} ownerId={property.ownerId} />
      </span>
    </div>
  );
}
