import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="mx-auto flex max-w-3xl flex-1 flex-col items-center justify-center px-4 py-24 text-center">
      <p className="font-mono text-[11px] uppercase tracking-widest text-terracotta mb-3">
        A field guide, not a feed
      </p>
      <h1 className="font-serif text-5xl leading-tight text-ink sm:text-6xl">
        Every AI event in Pune, in one calendar.
      </h1>
      <p className="mt-4 max-w-xl text-lg text-stone">
        Meetups, conferences, workshops, hackathons and more — automatically
        discovered, de-duplicated, and kept up to date. Click through for
        full details and the original registration link.
      </p>
      <div className="mt-8 flex gap-4">
        <Button
          nativeButton={false}
          render={<Link href="/events" />}
          size="lg"
          className="rounded-full"
        >
          Browse events
        </Button>
      </div>
    </div>
  );
}
