"use client"

import { useMemo, useState } from "react"
import FullCalendar from "@fullcalendar/react"
import dayGridPlugin from "@fullcalendar/react/daygrid"
import timeGridPlugin from "@fullcalendar/react/timegrid"
import listPlugin from "@fullcalendar/react/list"
import interactionPlugin from "@fullcalendar/react/interaction"
import type { EventClickInfo, EventDisplayInfo } from "@fullcalendar/react"
import type { CalendarItem } from "@/lib/calendar-events"
import type { EventCategory, EventMode } from "@/generated/prisma/enums"
import { findClashingIds } from "@/lib/clash"
import { CalendarFilters } from "@/components/calendar/calendar-filters"
import { EventDetailDialog } from "@/components/calendar/event-detail-dialog"
import { AddPersonalEventDialog } from "@/components/calendar/add-personal-event-dialog"

interface CalendarViewProps {
  items: CalendarItem[]
  isLoggedIn: boolean
}

export function CalendarView({ items, isLoggedIn }: CalendarViewProps) {
  const [search, setSearch] = useState("")
  const [selectedCategories, setSelectedCategories] = useState<Set<EventCategory>>(new Set())
  const [selectedModes, setSelectedModes] = useState<Set<EventMode>>(new Set())
  const [myEventsOnly, setMyEventsOnly] = useState(false)
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null)

  const clashingIds = useMemo(() => {
    const committed = items.filter(
      (item) => item.kind === "personal" || item.userStatus === "registered" || item.userStatus === "going"
    )
    return findClashingIds(committed)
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

      return true
    })
  }, [items, search, myEventsOnly, selectedCategories, selectedModes])

  const calendarEvents = useMemo(
    () =>
      filteredItems.map((item) => ({
        id: item.id,
        title: item.title,
        start: item.startAt,
        end: item.endAt,
        backgroundColor: item.color,
        borderColor: clashingIds.has(item.id) ? "#dc2626" : item.color,
        classNames: clashingIds.has(item.id) ? ["ring-2", "ring-destructive"] : [],
      })),
    [filteredItems, clashingIds]
  )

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

  function handleEventClick(arg: EventClickInfo) {
    setSelectedItemId(arg.event.id)
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Calendar</h1>
        {isLoggedIn && <AddPersonalEventDialog />}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[240px_1fr]">
        <aside>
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
        </aside>

        <div className="min-w-0">
          <FullCalendar
            plugins={[dayGridPlugin, timeGridPlugin, listPlugin, interactionPlugin]}
            initialView="dayGridMonth"
            headerToolbar={{
              left: "prev,next today",
              center: "title",
              right: "dayGridMonth,timeGridWeek,timeGridDay,listWeek",
            }}
            events={calendarEvents}
            eventClick={handleEventClick}
            height="auto"
            eventContent={renderEventContent}
          />
        </div>
      </div>

      <EventDetailDialog
        item={selectedItem}
        onClose={() => setSelectedItemId(null)}
        isClashing={selectedItem !== null && clashingIds.has(selectedItem.id)}
      />
    </div>
  )
}

function renderEventContent(arg: EventDisplayInfo) {
  return <span className="truncate px-1">{arg.event.title}</span>
}
