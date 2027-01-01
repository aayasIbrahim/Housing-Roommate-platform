import type { ReactNode } from "react";

import { Logo } from "@/components/shared";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#eef4ef] px-4 py-10 sm:px-6">
      <Logo href="/" size="lg" className="mb-8" />
      <main className="w-full max-w-md rounded-3xl border border-[#dce5df] bg-white p-6 shadow-xl shadow-[#153b2f]/5 sm:p-10">
        {children}
      </main>
    </div>
  );
}
