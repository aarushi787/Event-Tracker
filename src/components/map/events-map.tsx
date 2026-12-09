"use client"

import dynamic from "next/dynamic"
import type { MapEvent } from "@/components/map/events-map-inner"

const EventsMapInner = dynamic(
  () => import("@/components/map/events-map-inner").then((mod) => mod.EventsMapInner),
  { ssr: false, loading: () => <div className="h-[600px] w-full animate-pulse rounded-lg bg-muted" /> }
)

export function EventsMap({ events }: { events: MapEvent[] }) {
  return <EventsMapInner events={events} />
}
