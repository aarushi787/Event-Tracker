import ical from "node-ical"
import type { VEvent } from "node-ical"
import type { IcsSourceConfig, RawEvent } from "@/lib/ingestion/types"

function plainValue(field: unknown): string | null {
  if (field == null) {
    return null
  }
  if (typeof field === "string") {
    return field
  }
  if (typeof field === "object" && "val" in field) {
    return String((field as { val: unknown }).val)
  }
  return String(field)
}

export async function fetchIcsEvents(source: IcsSourceConfig): Promise<RawEvent[]> {
  const parsed = await ical.async.fromURL(source.url)
  const events: RawEvent[] = []

  for (const value of Object.values(parsed)) {
    if (!value || (value as { type?: string }).type !== "VEVENT") {
      continue
    }

    const component = value as VEvent

    if (!component.start) {
      continue
    }

    events.push({
      title: plainValue(component.summary) ?? "Untitled event",
      description: plainValue(component.description),
      startAt: new Date(component.start),
      endAt: component.end ? new Date(component.end) : null,
      venueName: plainValue(component.location),
      address: null,
      isFree: null,
      priceText: null,
      organizer: source.organizer,
      imageUrl: null,
      primaryUrl: plainValue(component.url) ?? source.url,
      sourceEventId: component.uid ?? `${source.name}-${component.start.toString()}`,
    })
  }

  return events
}
