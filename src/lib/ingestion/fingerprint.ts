import { createHash } from "crypto"
import type { RawEvent } from "@/lib/ingestion/types"

function normalize(value: string): string {
  return value.toLowerCase().trim().replace(/\s+/g, " ")
}

// Fingerprint identifies "the same event" across sources: same title and
// start day, independent of description/venue wording differences.
export function buildFingerprint(event: RawEvent): string {
  const dayKey = event.startAt.toISOString().slice(0, 10)
  const titleKey = normalize(event.title)
  return createHash("sha256").update(`${titleKey}|${dayKey}`).digest("hex")
}

// Content hash detects whether a previously-ingested event's details changed
// (time, venue, description), to know when to update vs. skip.
export function buildContentHash(event: RawEvent): string {
  const parts = [
    normalize(event.title),
    event.startAt.toISOString(),
    event.endAt?.toISOString() ?? "",
    normalize(event.description ?? ""),
    normalize(event.venueName ?? ""),
    normalize(event.address ?? ""),
  ]
  return createHash("sha256").update(parts.join("|")).digest("hex")
}
