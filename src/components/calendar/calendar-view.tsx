"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import { ChevronLeft, ChevronRight, MapPin, CalendarX, TriangleAlert } from "lucide-react"
import type { CalendarItem } from "@/lib/calendar-events"
import type { EventCategory, EventMode } from "@/generated/prisma/enums"
import type { ActionItem, Event } from "@/generated/prisma/client"
import { findClashingIds } from "@/lib/clash"
import { formatEventDateRange, formatDayHeading, dayKey } from "@/lib/format-date"
import { buildMonthGrid } from "@/lib/month-grid"
import { toggleActionItemAction } from "@/lib/actions/action-items"
import { CalendarFilters } from "@/components/calendar/calendar-filters"
import { EventDetailDialog } from "@/components/calendar/event-detail-dialog"
import { AddPersonalEventDialog } from "@/components/calendar/add-personal-event-dialog"
import { SubscribeButton } from "@/components/calendar/subscribe-calendar-button"
import { Checkbox } from "@/components/ui/checkbox"
import { cn } from "cn"

type ActionItemWithEvent = ActionItem & { event: Pick<Event, "slug" | "title"> | null }

interface CalendarViewProps {
  items: CalendarItem[]
  actionItems: ActionItemWithEvent[]
  isLoggedIn: boolean
  feedUrl?: string | null
}

const MONTH_LABEL_FORMATTER = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  month: "long",
  year: "numeric",
})
const WEEKDAY_LETTERS = ["M", "T", "W", "T", "F", "S", "S"]

const EXCERPT_MAX_LENGTH = 180

function plainExcerpt(text: string): string {
  const plain = text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[*_#>`]/g, "")
    .replace(/\s+/g, " ")
    .trim()

  return plain.length > EXCERPT_MAX_LENGTH ? `${plain.slice(0, EXCERPT_MAX_LENGTH).trimEnd()}…` : plain
}

function statusBadge(item: CalendarItem): { label: string; className: string } | null {
  if (item.kind === "personal") {
    return { label: "Personal", className: "bg-sand text-ink" }
  }
  if (item.userStatus === "going") {
    return { label: "Going", className: "bg-forest text-cream" }
  }
  if (item.userStatus === "registered") {
    return { label: "Registered", className: "bg-cobalt-soft text-cobalt" }
  }
  if (item.userStatus === "interested" || item.bookmarked) {
    return { label: "Interested", className: "bg-sand text-ink" }
  }
  return null
}

export function CalendarView({ items, actionItems, isLoggedIn, feedUrl }: CalendarViewProps) {
  const [search, setSearch] = useState("")
  const [selectedCategories, setSelectedCategories] = useState<Set<EventCategory>>(new Set())
  const [selectedModes, setSelectedModes] = useState<Set<EventMode>>(new Set())
  const [myEventsOnly, setMyEventsOnly] = useState(false)
  const [selectedArea, setSelectedArea] = useState<string | null>(null)
  const [freeOnly, setFreeOnly] = useState(false)
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null)
  const [monthCursor, setMonthCursor] = useState(() => {
    const now = new Date()
    return { year: now.getFullYear(), month: now.getMonth() }
  })

  const today = useMemo(() => new Date(), [])
  const todayKey = useMemo(() => dayKey(today), [today])

  const clashingIds = useMemo(() => {
    const committed = items.filter(
      (item) => item.kind === "personal" || item.userStatus === "registered" || item.userStatus === "going"
    )
    return findClashingIds(committed)
  }, [items])

  const areaOptions = useMemo(() => {
    const counts = new Map<string, number>()
    for (const item of items) {
      if (item.kind === "event" && item.area) {
        counts.set(item.area, (counts.get(item.area) ?? 0) + 1)
      }
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5)
  }, [items])

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (search && !item.title.toLowerCase().includes(search.toLowerCase())) {
        return false
      }

      if (myEventsOnly && item.kind === "event" && !item.bookmarked && item.userStatus === null) {
        return false
      }

      if (item.kind === "event" && selectedCategories.size > 0 && item.category) {
        if (!selectedCategories.has(item.category)) {
          return false
        }
      }

      if (item.kind === "event" && selectedModes.size > 0 && item.mode) {
        if (!selectedModes.has(item.mode)) {
          return false
        }
      }

      if (selectedArea && item.area !== selectedArea) {
        return false
      }

      if (freeOnly && item.kind === "event" && !item.isFree) {
        return false
      }

      return true
    })
  }, [items, search, myEventsOnly, selectedCategories, selectedModes, selectedArea, freeOnly])

  const upcomingByDay = useMemo(() => {
    const upcoming = filteredItems
      .filter((item) => (item.endAt ?? item.startAt) >= today)
      .sort((a, b) => a.startAt.getTime() - b.startAt.getTime())

    const groups = new Map<string, { date: Date; items: CalendarItem[] }>()
    for (const item of upcoming) {
      const key = dayKey(item.startAt)
      const group = groups.get(key)
      if (group) {
        group.items.push(item)
      } else {
        groups.set(key, { date: item.startAt, items: [item] })
      }
    }
    return [...groups.values()]
  }, [filteredItems, today])

  const monthGrid = useMemo(
    () => buildMonthGrid(monthCursor.year, monthCursor.month),
    [monthCursor]
  )

  const dayHighlights = useMemo(() => {
    const highlights = new Map<string, "going" | "item">()
    for (const item of items) {
      const key = dayKey(item.startAt)
      if (item.userStatus === "going") {
        highlights.set(key, "going")
      } else if (!highlights.has(key)) {
        highlights.set(key, "item")
      }
    }
    return highlights
  }, [items])

  const venueSummary = useMemo(() => {
    const venues = new Set<string>()
    for (const item of filteredItems) {
      if (item.venueName) {
        venues.add(item.venueName)
      }
    }
    return [...venues]
  }, [filteredItems])

  const openActionItems = useMemo(() => actionItems.filter((item) => !item.done), [actionItems])

  const selectedItem = useMemo(
    () => items.find((item) => item.id === selectedItemId) ?? null,
    [items, selectedItemId]
  )

  function toggleCategory(category: EventCategory) {
    setSelectedCategories((prev) => {
      const next = new Set(prev)
      if (next.has(category)) {
        next.delete(category)
      } else {
        next.add(category)
      }
      return next
    })
  }

  function toggleMode(mode: EventMode) {
    setSelectedModes((prev) => {
      const next = new Set(prev)
      if (next.has(mode)) {
        next.delete(mode)
      } else {
        next.add(mode)
      }
      return next
    })
  }

  function shiftMonth(delta: number) {
    setMonthCursor((prev) => {
      const next = new Date(Date.UTC(prev.year, prev.month + delta, 1))
      return { year: next.getUTCFullYear(), month: next.getUTCMonth() }
    })
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8">
      <section className="flex flex-col gap-4 border-b border-rule pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-widest text-terracotta mb-1">
            Your Calendar
          </p>
          <h1 className="font-serif text-4xl text-ink">Your Pune AI Calendar</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setSelectedArea(null)
              setFreeOnly(false)
            }}
            className={cn(
              "px-3.5 py-1.5 rounded-full text-[12px] font-medium border transition-all duration-300",
              !selectedArea && !freeOnly
                ? "bg-terracotta text-white border-transparent"
                : "bg-cream border-rule text-stone hover:text-ink"
            )}
          >
            All Pune
          </button>
          {areaOptions.map(([area, count]) => (
            <button
              key={area}
              type="button"
              onClick={() => setSelectedArea((prev) => (prev === area ? null : area))}
              className={cn(
                "px-3.5 py-1.5 rounded-full text-[12px] font-medium border transition-all duration-300",
                selectedArea === area
                  ? "bg-terracotta text-white border-transparent"
                  : "bg-cream border-rule text-stone hover:text-ink"
              )}
            >
              {area} · {count}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setFreeOnly((prev) => !prev)}
            className={cn(
              "px-3.5 py-1.5 rounded-full text-[12px] font-medium border transition-all duration-300",
              freeOnly
                ? "bg-terracotta text-white border-transparent"
                : "bg-cream border-rule text-stone hover:text-ink"
            )}
          >
            Free only
          </button>
          {isLoggedIn && <AddPersonalEventDialog />}
          {isLoggedIn && feedUrl && <SubscribeButton feedUrl={feedUrl} />}
        </div>
      </section>

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8 flex flex-col gap-6">
          {upcomingByDay.map(({ date, items: dayItems }) => {
            const clashCount = dayItems.filter((item) => clashingIds.has(item.id)).length
            const anyGoing = dayItems.some((item) => item.userStatus === "going")

            return (
              <div key={dayKey(date)} id={`day-${dayKey(date)}`} className="flex flex-col gap-4">
                <div className="flex items-center justify-between border-b border-rule pb-2">
                  <h2 className="font-serif text-2xl text-ink">{formatDayHeading(date)}</h2>
                  {anyGoing ? (
                    <span className="font-mono text-[11px] font-medium text-forest">Confirmed going</span>
                  ) : (
                    <span className="font-mono text-[11px] text-stone">
                      {dayItems.length} gathering{dayItems.length === 1 ? "" : "s"}
                      {clashCount > 0 ? ` · ${clashCount} clash${clashCount === 1 ? "" : "es"}` : ""}
                    </span>
                  )}
                </div>

                {dayItems.map((item) => {
                  const badge = statusBadge(item)
                  const clashing = clashingIds.has(item.id)

                  return (
                    <article
                      key={item.id}
                      className={cn(
                        "glass-card fade-in-up flex flex-col gap-3 p-5",
                        item.userStatus === "going" && "border-2 border-forest/40"
                      )}
                    >
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                        {item.imageUrl && (
                          <div className="md:col-span-4 rounded-lg overflow-hidden border border-rule h-36">
                            {/* eslint-disable-next-line @next/next/no-img-element --
                                imageUrl comes from arbitrary external/submitted sources;
                                next/image would need a broad remote-pattern allowlist,
                                making the server-side optimizer fetch attacker-influenced
                                URLs (SSRF risk). A plain client-fetched <img> avoids that. */}
                            <img
                              src={item.imageUrl}
                              alt={item.title}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}
                        <div className={cn("flex flex-col gap-2.5", item.imageUrl ? "md:col-span-8" : "md:col-span-12")}>
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-mono text-[11px] text-stone">
                              {formatEventDateRange(item.startAt, item.endAt)}
                              {item.venueName ? ` · ${item.venueName}` : item.location ? ` · ${item.location}` : ""}
                            </span>
                            <div className="flex items-center gap-2">
                              {clashing && (
                                <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-terracotta-soft text-terracotta text-[11px] font-medium">
                                  <TriangleAlert className="size-3" />
                                  Clashes with another plan
                                </span>
                              )}
                              {badge && (
                                <span className={cn("px-2.5 py-0.5 rounded-full text-[11px] font-semibold", badge.className)}>
                                  {badge.label}
                                </span>
                              )}
                            </div>
                          </div>
                          <h3 className="font-serif text-2xl leading-snug text-ink">{item.title}</h3>
                          {(item.description || item.notes) && (
                            <p className="text-[13px] text-stone leading-relaxed">
                              {plainExcerpt(item.description ?? item.notes ?? "")}
                            </p>
                          )}
                          <div className="flex items-center justify-between pt-2 border-t border-rule/70">
                            <div className="flex items-center gap-3 text-[12px] text-stone">
                              {item.kind === "event" && item.isFree !== undefined && (
                                <span>{item.isFree ? "Free" : item.priceText ?? "Paid"}</span>
                              )}
                              {item.kind === "event" && item.almostFull && (
                                <span className="text-terracotta font-medium">Almost full</span>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => setSelectedItemId(item.id)}
                              className="text-[12px] font-semibold text-terracotta hover:underline"
                            >
                              View details →
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  )
                })}
              </div>
            )
          })}

          {upcomingByDay.length === 0 && (
            <div className="glass-card flex flex-col items-center gap-2 p-12 text-center text-stone">
              <CalendarX className="size-8 text-stone/50" />
              <p>No upcoming gatherings match these filters.</p>
            </div>
          )}
        </div>

        <aside className="lg:col-span-4 flex flex-col gap-6">
          <section className="glass-card flex flex-col gap-4 p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl text-ink">
                {MONTH_LABEL_FORMATTER.format(new Date(Date.UTC(monthCursor.year, monthCursor.month, 1)))}
              </h2>
              <div className="flex items-center gap-2 text-stone">
                <button
                  type="button"
                  onClick={() => shiftMonth(-1)}
                  className="size-11 rounded-full border border-rule hover:text-ink flex items-center justify-center"
                  aria-label="Previous month"
                >
                  <ChevronLeft className="size-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => shiftMonth(1)}
                  className="size-11 rounded-full border border-rule hover:text-ink flex items-center justify-center"
                  aria-label="Next month"
                >
                  <ChevronRight className="size-3.5" />
                </button>
              </div>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center font-mono text-[11px] text-stone">
              {WEEKDAY_LETTERS.map((letter, i) => (
                <span key={i}>{letter}</span>
              ))}
              {monthGrid.map((cell) => {
                const highlight = dayHighlights.get(cell.key)
                const isToday = cell.key === todayKey
                return (
                  <button
                    key={cell.key}
                    type="button"
                    onClick={() => document.getElementById(`day-${cell.key}`)?.scrollIntoView({ behavior: "smooth", block: "center" })}
                    className={cn(
                      "py-1.5 rounded-full",
                      !cell.inCurrentMonth && "italic text-stone/50",
                      isToday && "bg-terracotta text-white font-semibold",
                      !isToday && highlight === "going" && "bg-forest-soft text-forest font-semibold",
                      !isToday && highlight === "item" && "bg-cobalt-soft text-cobalt font-semibold"
                    )}
                  >
                    {cell.date.getUTCDate()}
                  </button>
                )
              })}
            </div>
          </section>

          <CalendarFilters
            search={search}
            onSearchChange={setSearch}
            selectedCategories={selectedCategories}
            onToggleCategory={toggleCategory}
            selectedModes={selectedModes}
            onToggleMode={toggleMode}
            myEventsOnly={myEventsOnly}
            onMyEventsOnlyChange={setMyEventsOnly}
            isLoggedIn={isLoggedIn}
          />

          {isLoggedIn && (
            <section className="glass-card flex flex-col gap-3 bg-sand/60 p-5">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-xl text-ink">Margin Notes</h2>
                <span className="font-mono text-[11px] text-stone">{openActionItems.length} open</span>
              </div>
              <ul className="flex flex-col gap-2.5 text-[13px]">
                {openActionItems.slice(0, 5).map((item) => (
                  <li key={item.id} className="p-3 rounded-lg bg-cream border border-rule flex items-start gap-2.5">
                    <Checkbox
                      className="mt-0.5"
                      checked={item.done}
                      onCheckedChange={() => void toggleActionItemAction(item.id, item.event?.slug ?? null)}
                    />
                    <span className="text-ink">{item.text}</span>
                  </li>
                ))}
                {openActionItems.length === 0 && (
                  <p className="text-stone">No open action items. Add one from any event&apos;s notes.</p>
                )}
              </ul>
              {openActionItems.length > 5 && (
                <Link href="/notes" className="text-[12px] font-semibold text-terracotta hover:underline">
                  View all in Notes →
                </Link>
              )}
            </section>
          )}

          <section className="glass-card flex flex-col gap-2 p-5">
            <div className="flex items-center gap-2 text-ink">
              <MapPin className="size-4 text-terracotta" />
              <span className="font-medium text-[13px]">
                {venueSummary.length} verified venue{venueSummary.length === 1 ? "" : "s"} this week
              </span>
            </div>
            {venueSummary.length > 0 && (
              <p className="text-[12px] text-stone leading-relaxed">{venueSummary.slice(0, 5).join(" · ")}</p>
            )}
          </section>
        </aside>
      </div>

      <EventDetailDialog
        item={selectedItem}
        onClose={() => setSelectedItemId(null)}
        isClashing={selectedItem !== null && clashingIds.has(selectedItem.id)}
      />
    </div>
  )
}
