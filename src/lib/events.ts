import { io } from "next/cache"
import { prisma } from "@/lib/prisma"
import type { Event } from "@/generated/prisma/client"

export async function getUpcomingEvents(): Promise<Event[]> {
  await io()

  return prisma.event.findMany({
    where: {
      status: { not: "cancelled" },
      startAt: { gte: new Date() },
      needsReview: false,
    },
    orderBy: { startAt: "asc" },
  })
}

// Events awaiting admin review (public submissions, low-confidence ingested
// events) are not publicly visible yet, so this intentionally excludes them —
// the public page 404s until an admin approves it in /admin/review.
export async function getEventBySlug(slug: string): Promise<Event | null> {
  return prisma.event.findFirst({
    where: { slug, needsReview: false },
  })
}

export interface HomeStats {
  upcomingCount: number
  organizerCount: number
  categoryCount: number
}

export async function getHomeStats(): Promise<HomeStats> {
  await io()

  const events = await prisma.event.findMany({
    where: {
      status: { not: "cancelled" },
      startAt: { gte: new Date() },
      needsReview: false,
    },
    select: { organizer: true, category: true },
  })

  return {
    upcomingCount: events.length,
    organizerCount: new Set(events.map((e) => e.organizer).filter(Boolean)).size,
    categoryCount: new Set(events.map((e) => e.category)).size,
  }
}

export async function getRelatedEvents(event: Event, limit = 3): Promise<Event[]> {
  await io()

  return prisma.event.findMany({
    where: {
      id: { not: event.id },
      status: { not: "cancelled" },
      startAt: { gte: new Date() },
      needsReview: false,
      OR: [{ category: event.category }, { organizer: event.organizer }],
    },
    orderBy: { startAt: "asc" },
    take: limit,
  })
}
