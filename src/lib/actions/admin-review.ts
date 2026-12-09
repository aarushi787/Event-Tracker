"use server"

import { revalidatePath } from "next/cache"
import { prisma } from "@/lib/prisma"
import { requireAdmin } from "@/lib/admin"
import { EventCategory, EventMode } from "@/generated/prisma/enums"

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

export async function updateReviewedEventAction(eventId: string, formData: FormData): Promise<void> {
  await requireAdmin()

  const category = formData.get("category")
  const mode = formData.get("mode")

  const validCategories = Object.values(EventCategory) as string[]
  const validModes = Object.values(EventMode) as string[]

  if (typeof category !== "string" || !validCategories.includes(category)) {
    throw new Error("Invalid category.")
  }
  if (typeof mode !== "string" || !validModes.includes(mode)) {
    throw new Error("Invalid mode.")
  }

  await prisma.event.update({
    where: { id: eventId },
    data: { category: category as EventCategory, mode: mode as EventMode, needsReview: false },
  })

  revalidatePath("/admin/review")
}
