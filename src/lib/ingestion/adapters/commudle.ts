import * as cheerio from "cheerio"
import type { CommudleSourceConfig, RawEvent } from "@/lib/ingestion/types"

// Commudle's own frontend is a client-rendered SPA that reads this same
// public, unauthenticated JSON API — no HTML scraping or browser needed.
const API_URL = "https://json.commudle.com/api/v2/events/public"

interface CommudleLocation {
  name?: string
  address?: string
}

interface CommudleTag {
  name?: string
}

interface CommudleEvent {
  name?: string
  description?: string
  start_time?: string
  end_time?: string
  slug?: string
  kommunity_slug?: string
  kommunity?: { name?: string }
  header_image?: { url?: string }
  event_locations?: CommudleLocation[]
  tags?: CommudleTag[]
}

interface CommudlePage {
  data?: { page?: { data?: CommudleEvent }[] }
}

function htmlToText(html: string | undefined): string | null {
  if (!html) {
    return null
  }
  const text = cheerio.load(html).text().replace(/\s+/g, " ").trim()
  return text.length > 0 ? text : null
}

function mentionsCity(event: CommudleEvent, city: string): boolean {
  const location = event.event_locations?.[0]
  const haystack = [
    location?.address,
    location?.name,
    event.kommunity?.name,
    event.kommunity_slug,
    event.name,
    ...(event.tags?.map((tag) => tag.name) ?? []),
  ]
  const needle = city.toLowerCase()
  return haystack.some((value) => value?.toLowerCase().includes(needle))
}

export async function fetchCommudleEvents(source: CommudleSourceConfig): Promise<RawEvent[]> {
  const response = await fetch(`${API_URL}?when=future&limit=100`)
  if (!response.ok) {
    throw new Error(`Commudle API responded with ${response.status}`)
  }

  const payload = (await response.json()) as CommudlePage
  const items = (payload.data?.page ?? []).map((entry) => entry.data).filter((item): item is CommudleEvent => Boolean(item))

  const events: RawEvent[] = []

  for (const item of items) {
    if (!item.name || !item.start_time) {
      continue
    }
    if (!mentionsCity(item, source.cityFilter)) {
      continue
    }

    const startAt = new Date(item.start_time)
    if (Number.isNaN(startAt.getTime())) {
      continue
    }

    const location = item.event_locations?.[0]
    const slug = item.slug ?? ""
    const primaryUrl = slug
      ? `https://www.commudle.com/communities/${item.kommunity_slug}/events/${slug}`
      : "https://www.commudle.com/events"

    events.push({
      title: item.name,
      description: htmlToText(item.description),
      startAt,
      endAt: item.end_time ? new Date(item.end_time) : null,
      venueName: location?.name ?? null,
      address: location?.address ?? null,
      isFree: null,
      priceText: null,
      organizer: item.kommunity?.name ?? source.name,
      imageUrl: item.header_image?.url ?? null,
      primaryUrl,
      sourceEventId: slug || `${source.name}-${item.name}-${item.start_time}`,
    })
  }

  return events
}
