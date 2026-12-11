"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { CalendarSearch } from "lucide-react"
import type { Event } from "@/generated/prisma/client"
import type { EventCategory, EventMode } from "@/generated/prisma/enums"
import { formatEventDateRange, formatShortDate } from "@/lib/format-date"
import { categoryLabels, modeLabels } from "@/lib/event-meta"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { cn } from "cn"

const ALL_CATEGORIES = Object.keys(categoryLabels) as EventCategory[]
const ALL_MODES = Object.keys(modeLabels) as EventMode[]

interface EventsListClientProps {
  events: Event[]
}

export function EventsListClient({ events }: EventsListClientProps) {
  const [search, setSearch] = useState("")
  const [category, setCategory] = useState<EventCategory | null>(null)
  const [mode, setMode] = useState<EventMode | null>(null)
  const [freeOnly, setFreeOnly] = useState(false)

  const filtered = useMemo(() => {
    return events.filter((event) => {
      if (search && !event.title.toLowerCase().includes(search.toLowerCase())) {
        return false
      }
      if (category && event.category !== category) {
        return false
      }
      if (mode && event.mode !== mode) {
        return false
      }
      if (freeOnly && !event.isFree) {
        return false
      }
      return true
    })
  }, [events, search, category, mode, freeOnly])

  return (
    <>
      <div className="mt-5 flex flex-col gap-3">
        <Input
          placeholder="Search events…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-sm"
        />
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setCategory(null)}
            className={cn(
              "px-3 py-1.5 rounded-full text-[12px] font-medium border transition-colors",
              !category ? "bg-terracotta text-white border-transparent" : "bg-cream border-rule text-stone hover:text-ink"
            )}
          >
            All categories
          </button>
          {ALL_CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory((prev) => (prev === c ? null : c))}
              className={cn(
                "px-3 py-1.5 rounded-full text-[12px] font-medium border transition-colors",
                category === c ? "bg-terracotta text-white border-transparent" : "bg-cream border-rule text-stone hover:text-ink"
              )}
            >
              {categoryLabels[c]}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {ALL_MODES.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode((prev) => (prev === m ? null : m))}
              className={cn(
                "px-3 py-1.5 rounded-full text-[12px] font-medium border transition-colors",
                mode === m ? "bg-cobalt text-white border-transparent" : "bg-cream border-rule text-stone hover:text-ink"
              )}
            >
              {modeLabels[m]}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setFreeOnly((prev) => !prev)}
            className={cn(
              "px-3 py-1.5 rounded-full text-[12px] font-medium border transition-colors",
              freeOnly ? "bg-forest text-white border-transparent" : "bg-cream border-rule text-stone hover:text-ink"
            )}
          >
            Free only
          </button>
        </div>
      </div>

      <p className="mt-4 font-mono text-[11px] uppercase tracking-widest text-stone">
        {filtered.length} upcoming gathering{filtered.length === 1 ? "" : "s"}
      </p>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {filtered.map((event, index) => (
          <Link
            key={event.id}
            href={`/events/${event.slug}`}
            className="fade-in-up block"
            style={{ animationDelay: `${Math.min(index, 8) * 80}ms` }}
          >
            <Card className="h-full overflow-hidden bg-cream py-0 gap-0 [&_img]:transition-transform [&_img]:duration-500 hover:[&_img]:scale-105">
              <div className="relative">
                {event.imageUrl ? (
                  <div className="h-44 w-full overflow-hidden border-b border-rule">
                    {/* eslint-disable-next-line @next/next/no-img-element --
                        imageUrl comes from arbitrary external/submitted sources;
                        next/image would need a broad remote-pattern allowlist,
                        making the server-side optimizer fetch attacker-influenced
                        URLs (SSRF risk). A plain client-fetched <img> avoids that. */}
                    <img src={event.imageUrl} alt={event.title} className="h-full w-full object-cover" />
                  </div>
                ) : (
                  <div className="flex h-44 w-full items-center justify-center border-b border-rule bg-sand">
                    <span className="font-serif text-3xl font-extrabold text-stone/50">
                      {categoryLabels[event.category]}
                    </span>
                  </div>
                )}
                {event.almostFull && (
                  <span className="absolute top-3 right-3 rounded-full bg-terracotta px-2.5 py-1 text-[10px] font-bold tracking-wide text-white uppercase shadow-[0_0_0_4px_rgba(11,77,162,0.15)]">
                    Filling fast
                  </span>
                )}
              </div>
              <CardHeader className="pt-5">
                <span className="font-mono text-[11px] text-stone">{formatShortDate(event.startAt)}</span>
                <CardTitle className="font-serif text-xl leading-snug text-ink">{event.title}</CardTitle>
              </CardHeader>
              <CardContent className="pb-5">
                <p className="text-sm text-stone">{formatEventDateRange(event.startAt, event.endAt)}</p>
                <p className="mt-1 text-sm text-stone">
                  {event.organizer} · {event.area ?? "Pune"}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Badge variant="secondary">{categoryLabels[event.category]}</Badge>
                  <Badge variant="outline">{event.isFree ? "Free" : event.priceText ?? "Paid"}</Badge>
                </div>
                <span className="mt-4 inline-flex w-full items-center justify-center rounded-full bg-terracotta py-2 text-[13px] font-bold tracking-wide text-white uppercase transition-transform group-hover/card:-translate-y-0.5">
                  View &amp; Register
                </span>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="mt-10 flex flex-col items-center gap-2 text-center text-stone">
          <CalendarSearch className="size-8 text-stone/50" />
          <p>No events match these filters.</p>
        </div>
      )}
    </>
  )
}
