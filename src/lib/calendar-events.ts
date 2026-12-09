import type { Event, PersonalEvent, UserEvent } from "@/generated/prisma/client"

export interface CalendarItem {
  id: string
  kind: "event" | "personal"
  title: string
  startAt: Date
  endAt: Date
  color?: string
  category?: Event["category"]
  mode?: Event["mode"]
  slug?: string
  venueName?: string | null
  area?: string | null
  isFree?: boolean
  priceText?: string | null
  almostFull?: boolean
  location?: string | null
  notes?: string | null
  userStatus?: UserEvent["status"] | null
  bookmarked?: boolean
  imageUrl?: string | null
  description?: string | null
  organizer?: string | null
}

const CATEGORY_COLORS: Record<Event["category"], string> = {
  meetup: "#2563eb",
  conference: "#7c3aed",
  workshop: "#059669",
  hackathon: "#dc2626",
  seminar: "#d97706",
  webinar: "#0891b2",
  academic_conference: "#9333ea",
  college_fest: "#db2777",
  networking: "#475569",
}

export function buildCalendarItems(
  events: Event[],
  personalEvents: PersonalEvent[],
  userEvents: UserEvent[]
): CalendarItem[] {
  const userEventByEventId = new Map(userEvents.map((ue) => [ue.eventId, ue]))

  const eventItems: CalendarItem[] = events.map((event) => {
    const userEvent = userEventByEventId.get(event.id)

    return {
      id: `event-${event.id}`,
      kind: "event",
      title: event.title,
      startAt: event.startAt,
      endAt: event.endAt ?? event.startAt,
      color: CATEGORY_COLORS[event.category],
      category: event.category,
      mode: event.mode,
      slug: event.slug,
      venueName: event.venueName,
      area: event.area,
      isFree: event.isFree,
      priceText: event.priceText,
      almostFull: event.almostFull,
      userStatus: userEvent?.status ?? null,
      bookmarked: userEvent?.bookmarked ?? false,
      imageUrl: event.imageUrl,
      description: event.description,
      organizer: event.organizer,
    }
  })

  const personalItems: CalendarItem[] = personalEvents.map((personalEvent) => ({
    id: `personal-${personalEvent.id}`,
    kind: "personal",
    title: personalEvent.title,
    startAt: personalEvent.startAt,
    endAt: personalEvent.endAt,
    color: personalEvent.color ?? "#64748b",
    location: personalEvent.location,
    notes: personalEvent.notes,
  }))

  return [...eventItems, ...personalItems]
}
