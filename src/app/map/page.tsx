import type { Metadata } from "next"
import { io } from "next/cache"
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
    <main className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="mb-2 text-2xl font-semibold">Map</h1>
      <p className="mb-6 text-sm text-muted-foreground">
        {mapEvents.length} upcoming event{mapEvents.length === 1 ? "" : "s"} with a known location.
      </p>
      {mapEvents.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No upcoming events have a location set yet.
        </p>
      ) : (
        <EventsMap events={mapEvents} />
      )}
    </main>
  )
}
