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
      <p className="mt-1 text-muted-foreground">
        {events.length} upcoming event{events.length === 1 ? "" : "s"}
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {events.map((event) => (
          <Link key={event.id} href={`/events/${event.slug}`}>
            <Card className="h-full transition-colors hover:border-foreground/30">
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-muted-foreground">
                    {formatShortDate(event.startAt)}
                  </span>
                  {event.almostFull && <Badge variant="destructive">Almost full</Badge>}
                </div>
                <CardTitle className="text-lg leading-snug">{event.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  {formatEventDateRange(event.startAt, event.endAt)}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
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
        <p className="mt-10 text-center text-muted-foreground">
          No upcoming events found. Run the seed script to add sample data.
        </p>
      )}
    </>
  );
}

export default function EventsPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="text-2xl font-bold tracking-tight">Upcoming AI events in Pune</h1>
      <Suspense fallback={<p className="mt-1 text-muted-foreground">Loading events…</p>}>
        <EventsList />
      </Suspense>
    </div>
  );
}
