import type { Metadata } from "next"
import { io } from "next/cache"
import { MapPinOff } from "lucide-react"
import { prisma } from "@/lib/prisma"
import { EventsMap } from "@/components/map/events-map"
import type { MapEvent } from "@/components/map/events-map-inner"

export const metadata: Metadata = {
  title: "Map | Pune AI Events",
  description: "See upcoming AI events in Pune on a map.",
}

export const instant = false

export default async function MapPage() {
  await io()

  const events = await prisma.event.findMany({
    where: {
      status: { not: "cancelled" },
      startAt: { gte: new Date() },
      lat: { not: null },
      lng: { not: null },
      needsReview: false,
    },
    orderBy: { startAt: "asc" },
    select: { id: true, slug: true, title: true, venueName: true, lat: true, lng: true, startAt: true },
  })

  const mapEvents: MapEvent[] = events
    .filter((e) => e.lat != null && e.lng != null)
    .map((e) => ({
      id: e.id,
      slug: e.slug,
      title: e.title,
      venueName: e.venueName,
      lat: e.lat as number,
      lng: e.lng as number,
      startAt: e.startAt.toISOString(),
    }))

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <p className="font-mono text-[11px] uppercase tracking-widest text-terracotta mb-1">
        Where it's happening
      </p>
      <h1 className="font-serif text-4xl text-ink">Pune AI events map</h1>
      <p className="mt-2 mb-6 text-sm text-stone">
        {mapEvents.length} upcoming event{mapEvents.length === 1 ? "" : "s"} with a known location.
      </p>
      {mapEvents.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-xl border border-rule bg-sand p-12 text-center text-stone">
          <MapPinOff className="size-8 text-stone/50" />
          <p>No upcoming events have a location set yet.</p>
        </div>
      ) : (
        <EventsMap events={mapEvents} />
      )}
    </main>
  )
}
