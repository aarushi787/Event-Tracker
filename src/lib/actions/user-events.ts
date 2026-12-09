"use server"

import { revalidatePath } from "next/cache"
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import type { UserEventStatus } from "@/generated/prisma/enums"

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
