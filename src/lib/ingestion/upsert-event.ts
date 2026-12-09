import { prisma } from "@/lib/prisma"
import { classifyEventWithAi } from "@/lib/ingestion/llm-classifier"
import { buildFingerprint, buildContentHash } from "@/lib/ingestion/fingerprint"
import { createEventWithUniqueSlug } from "@/lib/slugify"
import { sendPushNotification } from "@/lib/push"
import { notifyAdminOfNewEvent } from "@/lib/notify-admin"
import type { RawEvent, SourceConfig } from "@/lib/ingestion/types"

async function notifyTrackersOfChange(eventId: string, slug: string, title: string): Promise<void> {
  const trackers = await prisma.userEvent.findMany({
    where: { eventId, status: { in: ["registered", "going"] } },
    select: { userId: true },
  })

  for (const tracker of trackers) {
    const body = `${title} has been updated — check the details.`
    const url = `/events/${slug}`

    await prisma.notification.create({
      data: { userId: tracker.userId, eventId, title: "Event updated", body, url },
    })

    const subscriptions = await prisma.pushSubscription.findMany({
      where: { userId: tracker.userId },
    })
    for (const subscription of subscriptions) {
      await sendPushNotification(subscription, { title: "Event updated", body, url })
    }
  }
}

export type UpsertOutcome = "created" | "updated" | "unchanged" | "skipped_not_ai"

async function linkEventSource(eventId: string, source: SourceConfig): Promise<void> {
  const existing = await prisma.eventSource.findFirst({
    where: { eventId, sourceName: source.name },
  })

  if (existing) {
    await prisma.eventSource.update({
      where: { id: existing.id },
      data: { lastSeenAt: new Date() },
    })
    return
  }

  await prisma.eventSource.create({
    data: { eventId, sourceName: source.name, sourceUrl: source.url },
  })
}

export async function upsertEventFromRaw(raw: RawEvent, source: SourceConfig): Promise<UpsertOutcome> {
  const classification = await classifyEventWithAi(raw.title, raw.description)

  if (!classification.isAiRelated) {
    return "skipped_not_ai"
  }

  const fingerprint = buildFingerprint(raw)
  const contentHash = buildContentHash(raw)
  const existing = await prisma.event.findFirst({ where: { fingerprint } })

  if (existing) {
    await linkEventSource(existing.id, source)

    if (existing.contentHash === contentHash) {
      return "unchanged"
    }

    await prisma.event.update({
      where: { id: existing.id },
      data: {
        title: raw.title,
        description: raw.description,
        startAt: raw.startAt,
        endAt: raw.endAt,
        venueName: raw.venueName,
        address: raw.address,
        contentHash,
      },
    })
    await notifyTrackersOfChange(existing.id, existing.slug, raw.title)
    return "updated"
  }

  const event = await createEventWithUniqueSlug(raw.title, raw.startAt, (slug) =>
    prisma.event.create({
      data: {
        slug,
        title: raw.title,
        description: raw.description,
        startAt: raw.startAt,
        endAt: raw.endAt,
        venueName: raw.venueName,
        address: raw.address,
        isFree: raw.isFree ?? true,
        priceText: raw.priceText,
        organizer: raw.organizer,
        imageUrl: raw.imageUrl,
        primaryUrl: raw.primaryUrl,
        category: classification.category,
        mode: classification.mode,
        topics: classification.topics,
        aiConfidence: classification.confidence,
        needsReview: classification.needsReview,
        fingerprint,
        contentHash,
      },
    })
  )

  await linkEventSource(event.id, source)
  await notifyAdminOfNewEvent(event)
  return "created"
}
