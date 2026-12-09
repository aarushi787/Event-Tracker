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
