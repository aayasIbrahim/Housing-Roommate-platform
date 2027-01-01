import { Suspense, type ReactNode } from "react";

import { MarketingFooter, MarketingNavbar } from "@/components/marketing";

/** Shell shared by the public marketing pages (home, properties, about, contact). */
export default function MarketingLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-1 flex-col bg-[#f7faf8]">
      <Suspense
        fallback={
          <div
            aria-hidden="true"
            className="h-16 border-b border-[#dce5df]/80 bg-[#f7faf8] lg:h-18"
          />
        }
      >
        <MarketingNavbar />
      </Suspense>
      <main className="flex flex-1 flex-col">{children}</main>
      <MarketingFooter />
    </div>
  );
}
