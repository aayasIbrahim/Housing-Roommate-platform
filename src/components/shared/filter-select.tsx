"use client";

import type { ReactNode } from "react";

import { selectClassName } from "@/components/modules/owner-application/owner-application.shared";

interface FilterSelectProps {
  value: string;
  onChange: (value: string) => void;
  ariaLabel: string;
  children: ReactNode;
}

/** Styled native `<select>` for list filter bars. Options are children. */
export function FilterSelect({
  value,
  onChange,
  ariaLabel,
  children,
}: FilterSelectProps) {
  return (
    <select
      value={value}
      onChange={(event) => onChange(event.target.value)}
      aria-label={ariaLabel}
      className={selectClassName}
    >
      {children}
    </select>
  );
}
