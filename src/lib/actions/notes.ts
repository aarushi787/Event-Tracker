"use server"

import { revalidatePath } from "next/cache"
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { saveNoteSchema } from "@/lib/validation/notes"

export interface SaveNoteResult {
  error?: string
}

function parseTags(tags: string | undefined): string[] {
  if (!tags) {
    return []
  }
  return tags
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean)
}

export async function saveNoteAction(
  slug: string,
  _prevState: SaveNoteResult,
  formData: FormData
): Promise<SaveNoteResult> {
  const session = await auth()
  if (!session?.user) {
    return { error: "You must be logged in." }
  }

  const parsed = saveNoteSchema.safeParse({
    eventId: formData.get("eventId"),
    section: formData.get("section"),
    contentJson: formData.get("contentJson"),
    contentText: formData.get("contentText"),
    tags: formData.get("tags"),
  })

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input." }
  }

  const { eventId, section, contentJson, contentText, tags } = parsed.data

  const existing = await prisma.note.findFirst({
    where: { userId: session.user.id, eventId, section },
  })

  if (existing) {
    await prisma.note.update({
      where: { id: existing.id },
      data: {
        contentJson: JSON.parse(contentJson),
        contentText,
        tags: parseTags(tags),
      },
    })
  } else {
    await prisma.note.create({
      data: {
        userId: session.user.id,
        eventId,
        section,
        contentJson: JSON.parse(contentJson),
        contentText,
        tags: parseTags(tags),
      },
    })
  }

  revalidatePath(`/events/${slug}`)
  revalidatePath("/notes")
  return {}
}
