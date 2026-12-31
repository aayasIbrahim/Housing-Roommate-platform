"use client";

import type { ReactNode } from "react";
import QueryProvider from "./query.provider";
import GoogleAuthProvider from "./google-auth.provider";
import SocketProvider from "./socket.provider";

import { TooltipProvider } from "@/components/ui/tooltip";

// Note: <Toaster /> is mounted in the root layout (src/app/layout.tsx).
export default function Providers({ children }: { children: ReactNode }) {
  return (
    <GoogleAuthProvider>
      <QueryProvider>
        <SocketProvider>
          <TooltipProvider>{children}</TooltipProvider>
        </SocketProvider>
      </QueryProvider>
    </GoogleAuthProvider>
  );
}
