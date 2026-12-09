"use server"

import { revalidatePath } from "next/cache"
import { prisma } from "@/lib/prisma"
import { requireAdmin } from "@/lib/admin"
import type { EventCategory, EventMode } from "@/generated/prisma/enums"

export async function approveEventAction(eventId: string): Promise<void> {
  await requireAdmin()

  await prisma.event.update({
    where: { id: eventId },
    data: { needsReview: false },
  })

  revalidatePath("/admin/review")
}

export async function rejectEventAction(eventId: string): Promise<void> {
  await requireAdmin()

  await prisma.event.delete({ where: { id: eventId } })

  revalidatePath("/admin/review")
}

export async function updateReviewedEventAction(
  eventId: string,
  category: EventCategory,
  mode: EventMode
): Promise<void> {
  await requireAdmin()

  await prisma.event.update({
    where: { id: eventId },
    data: { category, mode, needsReview: false },
  })

  revalidatePath("/admin/review")
}
