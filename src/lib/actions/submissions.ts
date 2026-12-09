"use server"

import { revalidatePath } from "next/cache"
import { prisma } from "@/lib/prisma"
import { classifyEventWithAi } from "@/lib/ingestion/llm-classifier"
import { buildFingerprint, buildContentHash } from "@/lib/ingestion/fingerprint"
import { createEventWithUniqueSlug } from "@/lib/slugify"
import { notifyAdminOfNewEvent } from "@/lib/notify-admin"
import { submissionSchema } from "@/lib/validation/submission"

export interface SubmitEventResult {
  ok: boolean
  error?: string
}

export async function submitEventAction(
  _prevState: SubmitEventResult,
  formData: FormData
): Promise<SubmitEventResult> {
  const field = (name: string): string => String(formData.get(name) ?? "")

  const raw = {
    title: field("title"),
    description: field("description"),
    startAt: field("startAt"),
    endAt: field("endAt"),
    venueName: field("venueName"),
    address: field("address"),
    mode: field("mode"),
    isFree: formData.get("isFree") === "on",
    priceText: field("priceText"),
    organizer: field("organizer"),
    primaryUrl: field("primaryUrl"),
    submitterEmail: field("submitterEmail"),
  }

  const parsed = submissionSchema.safeParse(raw)
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid submission." }
  }

  const data = parsed.data
  const startAt = new Date(data.startAt)
  const endAt = data.endAt ? new Date(data.endAt) : null
  const description = data.description || null

  const classification = await classifyEventWithAi(data.title, description)

  const fingerprintInput = {
    title: data.title,
    startAt,
    primaryUrl: data.primaryUrl,
    sourceEventId: `community-${data.primaryUrl}`,
  }
  const fingerprint = buildFingerprint(fingerprintInput)
  const contentHash = buildContentHash({
    ...fingerprintInput,
    endAt,
    description,
    venueName: data.venueName || null,
    address: data.address || null,
  })

  const existing = await prisma.event.findFirst({ where: { fingerprint } })
  if (existing) {
    return { ok: false, error: "An event with this title and date already exists." }
  }

  const event = await createEventWithUniqueSlug(data.title, startAt, (slug) =>
    prisma.event.create({
      data: {
        slug,
        title: data.title,
        description,
        startAt,
        endAt,
        venueName: data.venueName || null,
        address: data.address || null,
        mode: data.mode,
        isFree: data.isFree,
        priceText: data.priceText || null,
        organizer: data.organizer || null,
        primaryUrl: data.primaryUrl,
        category: classification.category,
        topics: classification.topics,
        aiConfidence: classification.confidence,
        needsReview: true,
        fingerprint,
        contentHash,
      },
    })
  )

  await prisma.eventSource.create({
    data: {
      eventId: event.id,
      sourceName: "community_submission",
      sourceUrl: data.primaryUrl,
      rawJson: data.submitterEmail ? { submitterEmail: data.submitterEmail } : undefined,
    },
  })

  await notifyAdminOfNewEvent(event)

  revalidatePath("/admin/review")
  return { ok: true }
}
