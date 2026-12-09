import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { getUpcomingEvents } from "@/lib/events";
import { formatEventDateRange, formatShortDate } from "@/lib/format-date";
import { categoryLabels } from "@/lib/event-meta";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Events | Pune AI Events",
  description: "Every AI meetup, conference, workshop and hackathon in Pune.",
};

async function EventsList() {
  const events = await getUpcomingEvents();

  return (
    <>
      <p className="mt-1 font-mono text-[11px] uppercase tracking-widest text-stone">
        {events.length} upcoming gathering{events.length === 1 ? "" : "s"}
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {events.map((event, index) => (
          <Link
            key={event.id}
            href={`/events/${event.slug}`}
            className="fade-in-up block"
            style={{ animationDelay: `${Math.min(index, 8) * 80}ms` }}
          >
            <Card className="h-full overflow-hidden bg-cream py-0 gap-0 [&_img]:transition-transform [&_img]:duration-500 hover:[&_img]:scale-105">
              {event.imageUrl ? (
                <div className="h-32 w-full overflow-hidden border-b border-rule">
                  {/* eslint-disable-next-line @next/next/no-img-element --
                      imageUrl comes from arbitrary external/submitted sources;
                      next/image would need a broad remote-pattern allowlist,
                      making the server-side optimizer fetch attacker-influenced
                      URLs (SSRF risk). A plain client-fetched <img> avoids that. */}
                  <img
                    src={event.imageUrl}
                    alt={event.title}
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : (
                <div className="flex h-32 w-full items-center justify-center border-b border-rule bg-sand">
                  <span className="font-serif text-3xl italic text-stone/60">
                    {categoryLabels[event.category]}
                  </span>
                </div>
              )}
              <CardHeader className="pt-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] text-stone">
                    {formatShortDate(event.startAt)}
                  </span>
                  {event.almostFull && <Badge variant="destructive">Almost full</Badge>}
                </div>
                <CardTitle className="font-serif text-xl leading-snug text-ink">
                  {event.title}
                </CardTitle>
              </CardHeader>
              <CardContent className="pb-5">
                <p className="text-sm text-stone">
                  {formatEventDateRange(event.startAt, event.endAt)}
                </p>
                <p className="mt-1 text-sm text-stone">
                  {event.organizer} · {event.area ?? "Pune"}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Badge variant="secondary">{categoryLabels[event.category]}</Badge>
                  <Badge variant="outline">{event.isFree ? "Free" : event.priceText ?? "Paid"}</Badge>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {events.length === 0 && (
        <p className="mt-10 text-center text-stone">
          No upcoming events found. Run the seed script to add sample data.
        </p>
      )}
    </>
  );
}

export default function EventsPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <p className="font-mono text-[11px] uppercase tracking-widest text-terracotta mb-1">
        The Listings
      </p>
      <h1 className="font-serif text-4xl text-ink">Upcoming AI events in Pune</h1>
      <Suspense fallback={<p className="mt-1 text-stone">Loading events…</p>}>
        <EventsList />
      </Suspense>
    </div>
  );
}
