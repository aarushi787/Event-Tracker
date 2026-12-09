import { io } from "next/cache"
import { prisma } from "@/lib/prisma"
import type { Event, PersonalEvent, UserEvent } from "@/generated/prisma/client"

export interface CalendarData {
  events: Event[]
  personalEvents: PersonalEvent[]
  userEvents: UserEvent[]
}

export async function getCalendarData(userId: string | null): Promise<CalendarData> {
  await io()

  const [events, personalEvents, userEvents] = await Promise.all([
    prisma.event.findMany({
      where: { status: { not: "cancelled" }, needsReview: false },
      orderBy: { startAt: "asc" },
    }),
    userId
      ? prisma.personalEvent.findMany({
          where: { userId },
          orderBy: { startAt: "asc" },
        })
      : Promise.resolve([]),
    userId
      ? prisma.userEvent.findMany({
          where: { userId },
        })
      : Promise.resolve([]),
  ])

  return { events, personalEvents, userEvents }
}
