import Link from "next/link";

import { cn } from "@/lib/utils";

const MARK_SIZES = {
  sm: "size-8",
  default: "size-10",
  lg: "size-12",
} as const;

const TEXT_SIZES = {
  sm: "text-lg",
  default: "text-[22px]",
  lg: "text-[28px]",
} as const;

export type LogoSize = keyof typeof MARK_SIZES;

interface LogoMarkProps {
  className?: string;
}

/** NestMate house mark: a roof, a doorway and a little nest dot. */
export function LogoMark({ className }: LogoMarkProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className={cn("size-10 shrink-0", className)}
    >
      <rect width="48" height="48" rx="14" fill="#176b5b" />
      <path
        d="M10.5 24.25 24 12.75l13.5 11.5"
        stroke="white"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M15.5 22.5v12.25h17V22.5"
        stroke="white"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M20.75 34.75V28.5a3.25 3.25 0 0 1 6.5 0v6.25"
        stroke="#a7dfc8"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="24" cy="18.25" r="1.75" fill="#a7dfc8" />
    </svg>
  );
}

interface LogoProps {
  size?: LogoSize;
  /** Render only the mark (e.g. for compact headers or loading screens). */
  markOnly?: boolean;
  /** Wrap the logo in a Next.js link when provided. */
  href?: string;
  className?: string;
  textClassName?: string;
}

/** Reusable NestMate brand lockup used across public, auth and dashboard screens. */
export function Logo({
  size = "default",
  markOnly = false,
  href,
  className,
  textClassName,
}: LogoProps) {
  const content = (
    <>
      <LogoMark className={MARK_SIZES[size]} />
      {!markOnly && (
        <span
          className={cn(
            "[font-family:var(--font-display)] font-semibold tracking-tight text-[#172a25]",
            TEXT_SIZES[size],
            textClassName,
          )}
        >
          Nest<span className="text-[#176b5b]">Mate</span>
        </span>
      )}
    </>
  );

  const classes = cn("inline-flex items-center gap-2.5", className);

  if (href) {
    return (
      <Link
        href={href}
        aria-label="NestMate home"
        className={cn(
          classes,
          "rounded-lg transition-transform hover:scale-[1.02] focus-visible:ring-2 focus-visible:ring-[#38836d]/40 focus-visible:outline-none",
        )}
      >
        {content}
      </Link>
    );
  }

  return <span className={classes}>{content}</span>;
}
