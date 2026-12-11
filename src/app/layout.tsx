import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Inter } from "next/font/google";
import { SiteNav } from "@/components/site-nav";
import { PwaRegister } from "@/components/pwa-register";
import "./globals.css";

const sans = Inter({
  variable: "--font-sans",
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
});

const serif = Inter({
  variable: "--font-serif",
  weight: ["700", "800"],
  subsets: ["latin"],
});

const mono = Inter({
  variable: "--font-mono",
  weight: ["600", "700"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Pune AI Events",
  description: "Every AI event in Pune, in one calendar.",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/mccia-logo-mark.jpg",
    apple: "/mccia-logo-mark.jpg",
  },
};

export const viewport = {
  themeColor: "#0b4da2",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${sans.variable} ${serif.variable} ${mono.variable} h-full antialiased`}
    >
      <head>
        <script
          // Applies the saved theme before first paint, so there is no
          // flash of the wrong theme while React hydrates.
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.getItem("theme")==="dark")document.documentElement.classList.add("dark")}catch(e){}`,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-paper text-ink">
        <header className="border-b border-rule bg-paper/95 backdrop-blur-xl sticky top-0 z-40">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 h-20">
            <Link href="/" className="flex items-center gap-3">
              <Image
                src="/mccia-logo-mark.jpg"
                alt="MCCIA"
                width={112}
                height={56}
                className="h-10 w-auto shrink-0 object-contain"
                priority
              />
              <span>
                <span className="block font-serif text-[20px] font-extrabold leading-none text-ink">
                  Pune AI Events
                </span>
                <span className="block font-mono text-[10px] uppercase tracking-widest text-stone">
                  Discover · Register · Attend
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
