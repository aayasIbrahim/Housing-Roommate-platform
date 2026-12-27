import { House } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#eef4ef] px-4 py-10 sm:px-6">
      <Link href="/" className="group mb-8 flex items-center gap-2.5">
        <span className="flex size-11 items-center justify-center rounded-2xl bg-[#176b5b] text-white shadow-md shadow-[#176b5b]/20 transition-transform group-hover:scale-105">
          <House className="size-5" aria-hidden="true" />
        </span>
        <span className="[font-family:var(--font-display)] text-[26px] font-semibold tracking-tight text-[#172a25]">
          Nest<span className="text-[#176b5b]">Mate</span>
        </span>
      </Link>
      <main className="w-full max-w-md rounded-3xl border border-[#dce5df] bg-white p-6 shadow-xl shadow-[#153b2f]/5 sm:p-10">
        {children}
      </main>
    </div>
  );
}
