"use server"

import { revalidatePath } from "next/cache"
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { contactSchema } from "@/lib/validation/notes"

export interface ContactActionResult {
  error?: string
}

export async function createContactAction(
  slug: string,
  _prevState: ContactActionResult,
  formData: FormData
): Promise<ContactActionResult> {
  const session = await auth()
  if (!session?.user) {
    return { error: "You must be logged in." }
  }

  const parsed = contactSchema.safeParse({
    eventId: formData.get("eventId"),
    name: formData.get("name"),
    role: formData.get("role"),
    company: formData.get("company"),
    linkedinUrl: formData.get("linkedinUrl"),
    followUpNote: formData.get("followUpNote"),
  })

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input." }
  }

  await prisma.contact.create({
    data: {
      userId: session.user.id,
      eventId: parsed.data.eventId,
      name: parsed.data.name,
      role: parsed.data.role || null,
      company: parsed.data.company || null,
      linkedinUrl: parsed.data.linkedinUrl || null,
      followUpNote: parsed.data.followUpNote || null,
    },
  })

  revalidatePath(`/events/${slug}`)
  return {}
}

export async function deleteContactAction(contactId: string, slug: string): Promise<void> {
  const session = await auth()
  if (!session?.user) {
    throw new Error("You must be logged in.")
  }

  await prisma.contact.deleteMany({
    where: { id: contactId, userId: session.user.id },
  })

  revalidatePath(`/events/${slug}`)
}
