import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Bricolage_Grotesque, Outfit } from "next/font/google";
import { SiteNav } from "@/components/site-nav";
import { PwaRegister } from "@/components/pwa-register";
import "./globals.css";

const sans = Outfit({
  variable: "--font-sans",
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
});

const serif = Bricolage_Grotesque({
  variable: "--font-serif",
  weight: ["700", "800"],
  subsets: ["latin"],
});

const mono = Outfit({
  variable: "--font-mono",
  weight: ["600", "700"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Pune AI Events",
  description: "Every AI event in Pune, in one calendar.",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/icons/icon-192.png",
    apple: "/icons/icon-192.png",
  },
};

export const viewport = {
  themeColor: "#003f8a",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${sans.variable} ${serif.variable} ${mono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-paper text-ink">
        <header className="border-b border-rule bg-paper/95 backdrop-blur-xl sticky top-0 z-40">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 h-16">
            <Link href="/" className="flex items-center gap-2.5">
              <span className="w-8 h-8 shrink-0 rounded-full bg-terracotta text-cream flex items-center justify-center font-serif text-[18px] italic">
                P
              </span>
              <span>
                <span className="block font-serif text-[22px] leading-none text-ink">
                  Pune AI Gazette
                </span>
                <span className="block font-mono text-[10px] uppercase tracking-widest text-stone">
                  City Field Guide · IST
                </span>
              </span>
            </Link>
            <Suspense fallback={<div className="h-8 w-40" />}>
              <SiteNav />
            </Suspense>
          </div>
        </header>
        <main className="flex-1">{children}</main>
        <PwaRegister />
      </body>
    </html>
  );
}
