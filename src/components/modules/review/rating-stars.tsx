"use client";

import { Star } from "lucide-react";
import { useState } from "react";

import { cn } from "@/lib/utils";

const STAR_VALUES = [1, 2, 3, 4, 5] as const;

/** Read-only star row (filled up to `rating`). */
export function RatingStars({
  rating,
  className,
}: {
  rating: number;
  className?: string;
}) {
  return (
    <span
      className={cn("inline-flex items-center gap-0.5", className)}
      role="img"
      aria-label={`Rated ${rating} out of 5`}
    >
      {STAR_VALUES.map((value) => (
        <Star
          key={value}
          aria-hidden="true"
          className={cn(
            "size-4",
            value <= rating
              ? "fill-amber-400 text-amber-400"
              : "fill-[#e6f2ed] text-[#c8d8d0]",
          )}
        />
      ))}
    </span>
  );
}

/**
 * Interactive star picker for the write/edit dialogs: hover previews,
 * click/tap commits. Keyboard-focusable buttons announce their value.
 */
export function StarRatingInput({
  value,
  onChange,
  disabled,
}: {
  value: number;
  onChange: (value: number) => void;
  disabled?: boolean;
}) {
  const [hovered, setHovered] = useState(0);
  const shown = hovered || value;

  return (
    <span className="inline-flex items-center gap-1">
      {STAR_VALUES.map((star) => (
        <button
          key={star}
          type="button"
          disabled={disabled}
          aria-label={`Rate ${star} star${star === 1 ? "" : "s"}`}
          aria-pressed={value === star}
          onMouseEnter={() => setHovered(star)}
          onMouseLeave={() => setHovered(0)}
          onFocus={() => setHovered(star)}
          onBlur={() => setHovered(0)}
          onClick={() => onChange(star)}
          className="rounded p-0.5 outline-none transition-transform focus-visible:ring-2 focus-visible:ring-[#38836d]/40 disabled:opacity-50"
        >
          <Star
            aria-hidden="true"
            className={cn(
              "size-7 transition-colors",
              star <= shown
                ? "fill-amber-400 text-amber-400"
                : "fill-[#e6f2ed] text-[#9db8ab]",
            )}
          />
        </button>
      ))}
      <span className="ml-1 text-sm text-muted-foreground">
        {shown ? `${shown}/5` : "Tap to rate"}
      </span>
    </span>
  );
}
