import { prisma } from "@/lib/prisma"
import { SOURCES } from "@/lib/ingestion/sources"
import { fetchIcsEvents } from "@/lib/ingestion/adapters/ics"
import { fetchJsonLdEvents } from "@/lib/ingestion/adapters/json-ld"
import { fetchHtmlEvents } from "@/lib/ingestion/adapters/html"
import { fetchCommudleEvents } from "@/lib/ingestion/adapters/commudle"
import { fetchLumaEvents } from "@/lib/ingestion/adapters/luma"
import { upsertEventFromRaw } from "@/lib/ingestion/upsert-event"
import type { RawEvent, SourceConfig } from "@/lib/ingestion/types"

export interface SourceSummary {
  source: string
  found: number
  created: number
  updated: number
  skipped: number
  error?: string
}

async function fetchSourceEvents(source: SourceConfig): Promise<RawEvent[]> {
  switch (source.type) {
    case "ics":
      return fetchIcsEvents(source)
    case "json_ld":
      return fetchJsonLdEvents(source)
    case "html":
      return fetchHtmlEvents(source)
    case "commudle":
      return fetchCommudleEvents(source)
    case "luma":
      return fetchLumaEvents(source)
  }
}

async function runSource(source: SourceConfig): Promise<SourceSummary> {
  const run = await prisma.ingestionRun.create({ data: { source: source.name } })
  const summary: SourceSummary = { source: source.name, found: 0, created: 0, updated: 0, skipped: 0 }

  try {
    const rawEvents = await fetchSourceEvents(source)
    const now = new Date()
    const upcoming = rawEvents.filter((event) => event.startAt >= now)
    summary.found = upcoming.length

    for (const raw of upcoming) {
      const outcome = await upsertEventFromRaw(raw, source)
      if (outcome === "created") summary.created += 1
      else if (outcome === "updated") summary.updated += 1
      else summary.skipped += 1
    }
  } catch (error) {
    summary.error = error instanceof Error ? error.message : "Unknown error"
  }

  await prisma.ingestionRun.update({
    where: { id: run.id },
    data: {
      finishedAt: new Date(),
      found: summary.found,
      created: summary.created,
      updated: summary.updated,
      errors: summary.error ? [summary.error] : undefined,
    },
  })

  return summary
}

export async function runIngestion(): Promise<SourceSummary[]> {
  const summaries: SourceSummary[] = []

  for (const source of SOURCES) {
    summaries.push(await runSource(source))
  }

  return summaries
}
