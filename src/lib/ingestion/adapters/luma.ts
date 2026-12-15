import type { LumaSourceConfig, RawEvent } from "@/lib/ingestion/types"

// Luma's calendar pages are server-rendered Next.js pages that embed the full
// calendar JSON in a <script id="__NEXT_DATA__"> tag — no public API or
// browser needed, just the page HTML.
const NEXT_DATA_RE = /<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/

interface LumaGeoAddressInfo {
  city?: string
  city_state?: string
  full_address?: string
}

interface LumaEvent {
  name?: string
  start_at?: string
  end_at?: string
  url?: string
  cover_url?: string
  geo_address_info?: LumaGeoAddressInfo
}

interface LumaEntry {
  event?: LumaEvent
}

interface LumaCalendarData {
  calendar?: { name?: string }
  upcoming?: { entries?: LumaEntry[] }
}

function mentionsCity(event: LumaEvent, city: string): boolean {
  const geo = event.geo_address_info
  const haystack = [event.name, geo?.city, geo?.city_state, geo?.full_address]
  const needle = city.toLowerCase()
  return haystack.some((value) => value?.toLowerCase().includes(needle))
}

export async function fetchLumaEvents(source: LumaSourceConfig): Promise<RawEvent[]> {
  const response = await fetch(`https://luma.com/${source.slug}`)
  if (!response.ok) {
    throw new Error(`Luma page responded with ${response.status}`)
  }

  const html = await response.text()
  const match = NEXT_DATA_RE.exec(html)
  if (!match) {
    throw new Error(`Luma page for ${source.slug} did not contain __NEXT_DATA__`)
  }

  const nextData = JSON.parse(match[1]) as {
    props?: { pageProps?: { initialData?: { data?: LumaCalendarData } } }
  }
  const data = nextData.props?.pageProps?.initialData?.data
  const calendarName = data?.calendar?.name ?? source.name
  const entries = data?.upcoming?.entries ?? []

  const events: RawEvent[] = []

  for (const entry of entries) {
    const event = entry.event
    if (!event?.name || !event.start_at) {
      continue
    }
    if (!mentionsCity(event, source.cityFilter)) {
      continue
    }

    const startAt = new Date(event.start_at)
    if (Number.isNaN(startAt.getTime())) {
      continue
    }

    events.push({
      title: event.name,
      description: null,
      startAt,
      endAt: event.end_at ? new Date(event.end_at) : null,
      venueName: event.geo_address_info?.full_address ?? null,
      address: event.geo_address_info?.full_address ?? null,
      isFree: null,
      priceText: null,
      organizer: calendarName,
      imageUrl: event.cover_url ?? null,
      primaryUrl: event.url ? `https://luma.com/${event.url}` : source.url,
      sourceEventId: event.url ?? `${source.name}-${event.name}-${event.start_at}`,
    })
  }

  return events
}
