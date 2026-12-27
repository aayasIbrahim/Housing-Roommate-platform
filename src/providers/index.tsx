"use client";

import type { ReactNode } from "react";
import QueryProvider from "./query.provider";
import GoogleAuthProvider from "./google-auth.provider";

import { TooltipProvider } from "@/components/ui/tooltip";

// Note: <Toaster /> is mounted in the root layout (src/app/layout.tsx).
export default function Providers({ children }: { children: ReactNode }) {
  return (
    <GoogleAuthProvider>
      <QueryProvider>
        <TooltipProvider>{children}</TooltipProvider>
      </QueryProvider>
    </GoogleAuthProvider>
  );
}
