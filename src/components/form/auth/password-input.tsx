"use client";

import { useState } from "react";
import { Eye, EyeOff, LockKeyhole } from "lucide-react";
import { Input } from "@/components/ui/input";

interface PasswordInputProps {
  id: string;
  name: string;
  value: string;
  placeholder?: string;
  autoComplete?: string;
  onChange: (value: string) => void;
  onBlur: () => void;
}

/**
 * Password input with a show/hide toggle, shared by the login, reset and
 * change password forms so they all look and behave the same.
 */
export function PasswordInput({
  id,
  name,
  value,
  placeholder = "Enter your password",
  autoComplete = "current-password",
  onChange,
  onBlur,
}: PasswordInputProps) {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  return (
    <div className="relative">
      <LockKeyhole
        aria-hidden="true"
        className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[#7c8c85]"
      />
      <Input
        id={id}
        name={name}
        type={isPasswordVisible ? "text" : "password"}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        value={value}
        onBlur={onBlur}
        autoComplete={autoComplete}
        className="h-12 rounded-xl border-[#dce5df] bg-white pl-10 pr-12 shadow-sm shadow-[#153b2f]/[0.03] placeholder:text-[#a0ada6] focus-visible:border-[#38836d] focus-visible:ring-[#38836d]/15"
      />
      <button
        type="button"
        onClick={() => setIsPasswordVisible((visible) => !visible)}
        aria-label={isPasswordVisible ? "Hide password" : "Show password"}
        aria-pressed={isPasswordVisible}
        title={isPasswordVisible ? "Hide password" : "Show password"}
        className="absolute inset-y-0 right-1 flex size-10 items-center justify-center self-center rounded-lg text-muted-foreground transition-colors hover:bg-[#eef4ef] hover:text-[#176b5b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38836d]"
      >
        {isPasswordVisible ? (
          <EyeOff aria-hidden="true" className="size-4" />
        ) : (
          <Eye aria-hidden="true" className="size-4" />
        )}
      </button>
    </div>
  );
}
