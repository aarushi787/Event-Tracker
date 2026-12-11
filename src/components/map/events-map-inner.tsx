"use client"

import "leaflet/dist/leaflet.css"
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet"
import L from "leaflet"
import Link from "next/link"
import { useEffect, useState } from "react"
import { cn } from "cn"

const markerIcon = L.divIcon({
  className: "",
  html: `<svg width="28" height="40" viewBox="0 0 28 40" xmlns="http://www.w3.org/2000/svg">
    <path d="M14 0C6.3 0 0 6.3 0 14c0 10.5 14 26 14 26s14-15.5 14-26C28 6.3 21.7 0 14 0z" fill="#0b4da2"/>
    <circle cx="14" cy="14" r="5.5" fill="white"/>
  </svg>`,
  iconSize: [28, 40],
  iconAnchor: [14, 40],
  popupAnchor: [0, -36],
})

export interface MapEvent {
  id: string
  slug: string
  title: string
  venueName: string | null
  lat: number
  lng: number
  startAt: string
}

const PUNE_CENTER: [number, number] = [18.5204, 73.8567]

function FlyToEvent({ event }: { event: MapEvent | null }) {
  const map = useMap()
  useEffect(() => {
    if (event) {
      map.flyTo([event.lat, event.lng], 15, { duration: 0.6 })
    }
  }, [event, map])
  return null
}

export function EventsMapInner({ events }: { events: MapEvent[] }) {
  const [selected, setSelected] = useState<MapEvent | null>(null)

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <div className="order-2 flex max-h-[600px] flex-col gap-2 overflow-y-auto lg:order-1">
        {events.map((event) => (
          <button
            key={event.id}
            type="button"
            onClick={() => setSelected(event)}
            className={cn(
              "rounded-lg border p-3 text-left text-sm transition-colors",
              selected?.id === event.id
                ? "border-terracotta bg-terracotta-soft"
                : "border-rule bg-white hover:bg-sand"
            )}
          >
            <p className="font-medium text-ink">{event.title}</p>
            {event.venueName && <p className="text-stone">{event.venueName}</p>}
            <p className="font-mono text-[11px] text-stone">
              {new Date(event.startAt).toLocaleString("en-IN", {
                timeZone: "Asia/Kolkata",
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </p>
          </button>
        ))}
      </div>

      <div className="order-1 lg:order-2 lg:col-span-2">
        <MapContainer center={PUNE_CENTER} zoom={12} className="h-[600px] w-full rounded-lg" scrollWheelZoom>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <FlyToEvent event={selected} />
          {events.map((event) => (
            <Marker key={event.id} position={[event.lat, event.lng]} icon={markerIcon}>
              <Popup>
                <p className="font-medium">{event.title}</p>
                {event.venueName && <p>{event.venueName}</p>}
                <p>{new Date(event.startAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}</p>
                <Link href={`/events/${event.slug}`} className="underline">
                  View event
                </Link>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </div>
  )
}
