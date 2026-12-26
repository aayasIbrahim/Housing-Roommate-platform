import type { Metadata } from "next";
import { Geist, Geist_Mono, Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import Providers from "@/providers";
import { Toaster } from "@/components/ui/toast";


const inter = Inter({subsets:['latin'],variable:'--font-sans'});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});
const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "NestMate | Find Your Place, Find Your People",
    template: "%s | NestMate",
  },
  description:
    "NestMate helps you find housing, connect with compatible roommates, and discover a place to call home.",
  keywords: [
    "NestMate",
    "housing platform",
    "find a roommate",
    "roommate matching",
    "rental listings",
    "shared housing",
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={cn(
        "h-full",
        "antialiased",
        geistSans.variable,
        geistMono.variable,
        "font-sans",
        inter.variable,
        playfair.variable,
      )}
    >
      <Providers>
        <body className="flex min-h-full flex-col">
          {children}
          <Toaster />
        </body>
      </Providers>
    </html>
  );
}

