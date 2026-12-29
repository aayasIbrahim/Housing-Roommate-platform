"use client";

import { Search } from "lucide-react";

import { inputClassName } from "@/components/modules/owner-application/owner-application.shared";
import { Input } from "@/components/ui/input";

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  ariaLabel: string;
}

/**
 * Search box with the magnifier icon, used above every filterable list.
 * Debouncing (via `useDebounce`) stays with the caller — this is purely
 * presentational.
 */
export function SearchInput({
  value,
  onChange,
  placeholder,
  ariaLabel,
}: SearchInputProps) {
  return (
    <div className="relative">
      <Search
        aria-hidden="true"
        className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#7c8c85]"
      />
      <Input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
        className={`${inputClassName} pl-10`}
      />
    </div>
  );
}
