"use client";

import { useQueryClient } from "@tanstack/react-query";
import { Heart } from "lucide-react";

import { toastError } from "@/components/modules/owner-application/owner-application.shared";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import {
  favoriteCheckQueryKey,
  setFavoriteCheck,
  useAddFavorite,
  useDeleteFavoriteByProperty,
  useFavoriteCheck,
  useGetMe,
} from "@/hooks";
import { Role, type ApiResponse, type FavoriteCheck } from "@/types";

/**
 * Heart toggle for one property, backed by GET /favorites/my/check/:propertyId
 * (icon state) + POST /favorites / DELETE /favorites/property/:propertyId.
 * Renders nothing for ADMINs (the backend only lets SEEKER/OWNER favorite)
 * or on the signed-in user's own property. The flip is optimistic and rolls
 * back on error (e.g. the property was just unpublished).
 */
export function FavoriteToggle({
  propertyId,
  ownerId,
  variant = "icon",
  className,
}: {
  propertyId: string;
  /** Hides the toggle when this is the signed-in user's own property. */
  ownerId?: string;
  variant?: "icon" | "button";
  className?: string;
}) {
  const queryClient = useQueryClient();
  const { data: meData } = useGetMe();
  const user = meData?.data;
  const canFavorite =
    Boolean(user) &&
    (user?.role === Role.SEEKER || user?.role === Role.OWNER) &&
    ownerId !== user?.id;

  const { data: checkData } = useFavoriteCheck(propertyId, canFavorite);
  const isFavorite = checkData?.data.isFavorite ?? false;

  const { mutate: addFavorite, isPending: isAdding } = useAddFavorite();
  const { mutate: deleteFavorite, isPending: isRemoving } =
    useDeleteFavoriteByProperty();
  const busy = isAdding || isRemoving;

  if (!canFavorite) return null;

  const label = isFavorite ? "Remove from favorites" : "Add to favorites";

  function handleToggle(event: React.MouseEvent) {
    // Safe inside clickable cards/links.
    event.preventDefault();
    event.stopPropagation();
    if (busy) return;

    const previous = queryClient.getQueryData<ApiResponse<FavoriteCheck>>(
      favoriteCheckQueryKey(propertyId),
    );
    if (previous) {
      setFavoriteCheck(queryClient, propertyId, {
        ...previous,
        data: {
          ...previous.data,
          isFavorite: !previous.data.isFavorite,
          favoriteId: previous.data.isFavorite
            ? null
            : previous.data.favoriteId,
          favoritedAt: previous.data.isFavorite
            ? null
            : (previous.data.favoritedAt ?? new Date().toISOString()),
        },
      });
    }
    const rollback = () => setFavoriteCheck(queryClient, propertyId, previous);

    if (isFavorite) {
      deleteFavorite(propertyId, {
        onError: (err) => {
          rollback();
          toastError(err, "Failed to remove this favorite.");
        },
      });
    } else {
      addFavorite(
        { propertyId },
        {
          onError: (err) => {
            rollback();
            toastError(err, "Failed to add to favorites.");
          },
        },
      );
    }
  }

  if (variant === "button") {
    return (
      <Button
        type="button"
        variant="outline"
        disabled={busy}
        onClick={handleToggle}
        aria-pressed={isFavorite}
        aria-label={label}
        className={
          className ??
          "rounded-xl px-4 " +
            (isFavorite
              ? "border-red-200 bg-red-50 text-red-600 hover:bg-red-100 hover:text-red-700"
              : "")
        }
      >
        {busy ? (
          <Spinner />
        ) : (
          <Heart
            aria-hidden="true"
            className={`size-4 ${isFavorite ? "fill-red-500 text-red-500" : ""}`}
          />
        )}
        {isFavorite ? "Favorited" : "Favorite"}
      </Button>
    );
  }

  return (
    <button
      type="button"
      disabled={busy}
      onClick={handleToggle}
      aria-pressed={isFavorite}
      aria-label={label}
      title={label}
      className={
        className ??
        "flex size-9 items-center justify-center rounded-full bg-white/90 shadow-sm transition-colors hover:bg-white disabled:opacity-60"
      }
    >
      {busy ? (
        <Spinner />
      ) : (
        <Heart
          aria-hidden="true"
          className={`size-5 ${
            isFavorite ? "fill-red-500 text-red-500" : "text-[#40554d]"
          }`}
        />
      )}
    </button>
  );
}
