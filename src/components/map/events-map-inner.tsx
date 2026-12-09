"use client"

import "leaflet/dist/leaflet.css"
import { MapContainer, Marker, Popup, TileLayer } from "react-leaflet"
import L from "leaflet"
import Link from "next/link"

const markerIcon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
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

export function EventsMapInner({ events }: { events: MapEvent[] }) {
  return (
    <MapContainer center={PUNE_CENTER} zoom={12} className="h-[600px] w-full rounded-lg" scrollWheelZoom>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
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
  )
}
