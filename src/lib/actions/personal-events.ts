"use server"

import { revalidatePath } from "next/cache"
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { personalEventSchema } from "@/lib/validation/personal-event"

export interface PersonalEventActionResult {
  error?: string
}

export async function createPersonalEventAction(
  _prevState: PersonalEventActionResult,
  formData: FormData
): Promise<PersonalEventActionResult> {
  const session = await auth()
  if (!session?.user) {
    return { error: "You must be logged in." }
  }

  const parsed = personalEventSchema.safeParse({
    title: formData.get("title"),
    startAt: formData.get("startAt"),
    endAt: formData.get("endAt"),
    location: formData.get("location"),
    notes: formData.get("notes"),
    color: formData.get("color"),
  })

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input." }
  }

  await prisma.personalEvent.create({
    data: {
      userId: session.user.id,
      title: parsed.data.title,
      startAt: new Date(parsed.data.startAt),
      endAt: new Date(parsed.data.endAt),
      location: parsed.data.location || null,
      notes: parsed.data.notes || null,
      color: parsed.data.color || null,
    },
  })

  revalidatePath("/calendar")
  return {}
}

export async function deletePersonalEventAction(personalEventId: string): Promise<void> {
  const session = await auth()
  if (!session?.user) {
    throw new Error("You must be logged in.")
  }

  await prisma.personalEvent.deleteMany({
    where: { id: personalEventId, userId: session.user.id },
  })

  revalidatePath("/calendar")
}
