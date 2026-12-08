import { prisma } from "@/lib/prisma"
import type { Event } from "@/generated/prisma/client"

export async function getUpcomingEvents(): Promise<Event[]> {
  return prisma.event.findMany({
    where: {
      status: { not: "cancelled" },
      startAt: { gte: new Date() },
    },
    orderBy: { startAt: "asc" },
  })
}

export async function getEventBySlug(slug: string): Promise<Event | null> {
  return prisma.event.findUnique({
    where: { slug },
  })
}
