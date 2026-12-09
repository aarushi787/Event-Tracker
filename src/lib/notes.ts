import { io } from "next/cache"
import { prisma } from "@/lib/prisma"
import type { Note, Contact, ActionItem, Event } from "@/generated/prisma/client"

export interface EventNotesData {
  notes: Note[]
  contacts: Contact[]
  actionItems: ActionItem[]
}

export async function getEventNotesData(userId: string, eventId: string): Promise<EventNotesData> {
  const [notes, contacts, actionItems] = await Promise.all([
    prisma.note.findMany({ where: { userId, eventId } }),
    prisma.contact.findMany({ where: { userId, eventId }, orderBy: { createdAt: "desc" } }),
    prisma.actionItem.findMany({ where: { userId, eventId }, orderBy: { createdAt: "desc" } }),
  ])

  return { notes, contacts, actionItems }
}

export type NoteWithEvent = Note & { event: Pick<Event, "id" | "slug" | "title"> }

export async function searchUserNotes(userId: string, query: string): Promise<NoteWithEvent[]> {
  await io()

  return prisma.note.findMany({
    where: {
      userId,
      ...(query
        ? {
            OR: [
              { contentText: { contains: query, mode: "insensitive" } },
              { tags: { has: query.toLowerCase() } },
            ],
          }
        : {}),
    },
    include: { event: { select: { id: true, slug: true, title: true } } },
    orderBy: { updatedAt: "desc" },
  })
}

export async function getAllUserActionItems(userId: string): Promise<(ActionItem & { event: Pick<Event, "slug" | "title"> | null })[]> {
  return prisma.actionItem.findMany({
    where: { userId },
    include: { event: { select: { slug: true, title: true } } },
    orderBy: [{ done: "asc" }, { dueDate: "asc" }],
  })
}
