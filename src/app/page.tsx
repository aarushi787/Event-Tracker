import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="cta-banner mx-4 mt-6 flex min-h-[70vh] flex-1 flex-col items-center justify-center px-4 py-24 text-center sm:mx-6">
      <p className="font-mono text-[11px] uppercase tracking-widest text-white/80 mb-3">
        Pune's AI events, in one place
      </p>
      <h1 className="font-serif text-5xl leading-tight text-white sm:text-6xl">
        Discover. Register. Attend.
      </h1>
      <p className="mt-4 max-w-xl text-lg text-white/85">
        Meetups, conferences, workshops, hackathons and more — automatically
        discovered, de-duplicated, and kept up to date. One tap through to
        the original registration link.
      </p>
      <div className="mt-8 flex gap-4">
        <Button
          nativeButton={false}
          render={<Link href="/events" />}
          size="lg"
          className="rounded-full bg-white text-terracotta hover:-translate-y-0.5 hover:bg-white/90"
        >
          Browse events
        </Button>
      </div>
    </div>
  );
}
