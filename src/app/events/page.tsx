import type { Metadata } from "next";
import { getUpcomingEvents } from "@/lib/events";
import { EventsListClient } from "@/components/events/events-list-client";

export const metadata: Metadata = {
  title: "Events | Pune AI Events",
  description: "Every AI meetup, conference, workshop and hackathon in Pune.",
};

export default async function EventsPage() {
  const events = await getUpcomingEvents();

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <p className="font-mono text-[11px] uppercase tracking-widest text-terracotta mb-1">
        The Listings
      </p>
      <h1 className="font-serif text-4xl text-ink">Upcoming AI events in Pune</h1>
      <EventsListClient events={events} />
    </div>
  );
}
