"use server"

import { revalidatePath } from "next/cache"
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import type { UserEventStatus } from "@/generated/prisma/enums"
import { cancelEventReminders, scheduleEventReminders } from "@/lib/reminders"

const REMINDER_STATUSES: UserEventStatus[] = ["registered", "going"]

export async function setEventStatusAction(
  eventId: string,
  slug: string,
  status: UserEventStatus
): Promise<void> {
  const session = await auth()
  if (!session?.user) {
    throw new Error("You must be logged in.")
  }

  await prisma.userEvent.upsert({
    where: { userId_eventId: { userId: session.user.id, eventId } },
    create: { userId: session.user.id, eventId, status },
    update: { status },
  })

  if (REMINDER_STATUSES.includes(status)) {
    const [event, user] = await Promise.all([
      prisma.event.findUnique({
        where: { id: eventId },
        select: { id: true, startAt: true, registrationDeadline: true, lat: true, lng: true },
      }),
      prisma.user.findUnique({
        where: { id: session.user.id },
        select: { homeLat: true, homeLng: true },
      }),
    ])
    if (event && user) {
      await scheduleEventReminders(session.user.id, event, user)
    }
  } else {
    await cancelEventReminders(session.user.id, eventId)
  }

  revalidatePath(`/events/${slug}`)
}

export async function toggleBookmarkAction(eventId: string, slug: string): Promise<void> {
  const session = await auth()
  if (!session?.user) {
    throw new Error("You must be logged in.")
  }

  const existing = await prisma.userEvent.findUnique({
    where: { userId_eventId: { userId: session.user.id, eventId } },
  })

  await prisma.userEvent.upsert({
    where: { userId_eventId: { userId: session.user.id, eventId } },
    create: { userId: session.user.id, eventId, bookmarked: true },
    update: { bookmarked: !existing?.bookmarked },
  })

  revalidatePath(`/events/${slug}`)
}
