"use server"

import { revalidatePath } from "next/cache"
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { actionItemSchema } from "@/lib/validation/notes"

export interface ActionItemActionResult {
  error?: string
}

export async function createActionItemAction(
  slug: string | null,
  _prevState: ActionItemActionResult,
  formData: FormData
): Promise<ActionItemActionResult> {
  const session = await auth()
  if (!session?.user) {
    return { error: "You must be logged in." }
  }

  const parsed = actionItemSchema.safeParse({
    eventId: formData.get("eventId"),
    text: formData.get("text"),
    dueDate: formData.get("dueDate"),
  })

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input." }
  }

  await prisma.actionItem.create({
    data: {
      userId: session.user.id,
      eventId: parsed.data.eventId || null,
      text: parsed.data.text,
      dueDate: parsed.data.dueDate ? new Date(parsed.data.dueDate) : null,
    },
  })

  if (slug) {
    revalidatePath(`/events/${slug}`)
  }
  revalidatePath("/notes")
  revalidatePath("/calendar")
  return {}
}

export async function toggleActionItemAction(actionItemId: string, slug: string | null): Promise<void> {
  const session = await auth()
  if (!session?.user) {
    throw new Error("You must be logged in.")
  }

  const item = await prisma.actionItem.findFirst({
    where: { id: actionItemId, userId: session.user.id },
  })

  if (!item) {
    return
  }

  await prisma.actionItem.update({
    where: { id: item.id },
    data: { done: !item.done },
  })

  if (slug) {
    revalidatePath(`/events/${slug}`)
  }
  revalidatePath("/notes")
  revalidatePath("/calendar")
}

export async function deleteActionItemAction(actionItemId: string, slug: string | null): Promise<void> {
  const session = await auth()
  if (!session?.user) {
    throw new Error("You must be logged in.")
  }

  await prisma.actionItem.deleteMany({
    where: { id: actionItemId, userId: session.user.id },
  })

  if (slug) {
    revalidatePath(`/events/${slug}`)
  }
  revalidatePath("/notes")
  revalidatePath("/calendar")
}
