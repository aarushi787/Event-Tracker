import * as cheerio from "cheerio"
import type { JsonLdSourceConfig, RawEvent } from "@/lib/ingestion/types"

interface JsonLdEvent {
  "@type"?: string | string[]
  name?: string
  description?: string
  startDate?: string
  endDate?: string
  url?: string
  identifier?: string
  image?: string | string[]
  isAccessibleForFree?: boolean
  location?: {
    name?: string
    address?: string | { streetAddress?: string }
  }
  organizer?: { name?: string } | { name?: string }[]
}

function isEventType(value: JsonLdEvent["@type"]): boolean {
  if (!value) {
    return false
  }
  const types = Array.isArray(value) ? value : [value]
  return types.some((type) => type.toLowerCase().includes("event"))
}

function flattenJsonLd(parsed: unknown): JsonLdEvent[] {
  if (Array.isArray(parsed)) {
    return parsed.flatMap(flattenJsonLd)
  }

  if (typeof parsed !== "object" || parsed === null) {
    return []
  }

  const obj = parsed as {
    "@graph"?: unknown[]
    itemListElement?: { item?: unknown }[]
  } & JsonLdEvent

  if (Array.isArray(obj["@graph"])) {
    return obj["@graph"].flatMap(flattenJsonLd)
  }

  // Some event-listing pages (e.g. AI Tinkerers chapter sites) wrap each
  // event as an ItemList of ListItems rather than a flat array or @graph.
  if (Array.isArray(obj.itemListElement)) {
    return obj.itemListElement.flatMap((entry) => flattenJsonLd(entry.item))
  }

  return isEventType(obj["@type"]) ? [obj] : []
}

function extractAddress(location: JsonLdEvent["location"]): string | null {
  if (!location?.address) {
    return null
  }
  return typeof location.address === "string" ? location.address : location.address.streetAddress ?? null
}

function extractOrganizerName(organizer: JsonLdEvent["organizer"]): string | null {
  const first = Array.isArray(organizer) ? organizer[0] : organizer
  return first?.name ?? null
}

// Some sites' JSON-LD (e.g. stayhappening.com) embeds already-HTML-escaped
// text in string values ("MarTech &amp; AI" instead of "MarTech & AI") —
// decode it so it doesn't render literally on the page.
function decodeHtmlEntities(value: string | null | undefined): string | null {
  if (!value) {
    return null
  }
  return cheerio.load(`<div>${value}</div>`)("div").text()
}

export async function fetchJsonLdEvents(source: JsonLdSourceConfig): Promise<RawEvent[]> {
  const response = await fetch(source.url)
  const html = await response.text()
  const $ = cheerio.load(html)

  const events: JsonLdEvent[] = []

  $('script[type="application/ld+json"]').each((_, el) => {
    const raw = $(el).text()
    try {
      const parsed = JSON.parse(raw)
      events.push(...flattenJsonLd(parsed))
    } catch {
      // Malformed JSON-LD block on the page; skip it.
    }
  })

  return events
    .filter((event): event is JsonLdEvent & { name: string; startDate: string } =>
      Boolean(event.name && event.startDate && !Number.isNaN(Date.parse(event.startDate)))
    )
    .map((event) => ({
      title: decodeHtmlEntities(event.name) ?? event.name,
      description: decodeHtmlEntities(event.description),
      startAt: new Date(event.startDate),
      endAt: event.endDate ? new Date(event.endDate) : null,
      venueName: decodeHtmlEntities(event.location?.name),
      address: decodeHtmlEntities(extractAddress(event.location)),
      isFree: event.isAccessibleForFree ?? null,
      priceText: null,
      organizer: decodeHtmlEntities(extractOrganizerName(event.organizer)) ?? source.organizer,
      imageUrl: Array.isArray(event.image) ? event.image[0] ?? null : event.image ?? null,
      primaryUrl: event.url ?? source.url,
      sourceEventId: event.identifier ?? `${source.name}-${event.name}-${event.startDate}`,
    }))
}
