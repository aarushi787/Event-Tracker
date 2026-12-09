import * as cheerio from "cheerio"
import type { HtmlSourceConfig, RawEvent } from "@/lib/ingestion/types"

function resolveUrl(href: string | undefined, base: string): string | null {
  if (!href) {
    return null
  }
  try {
    return new URL(href, base).toString()
  } catch {
    return null
  }
}

export async function fetchHtmlEvents(source: HtmlSourceConfig): Promise<RawEvent[]> {
  const response = await fetch(source.url)
  const html = await response.text()
  const $ = cheerio.load(html)
  const { selectors } = source

  const events: RawEvent[] = []

  $(selectors.item).each((_, el) => {
    const node = $(el)
    const title = node.find(selectors.title).first().text().trim()
    const dateText = node.find(selectors.date).first().attr("datetime") ?? node.find(selectors.date).first().text().trim()
    const link = resolveUrl(node.find(selectors.link).first().attr("href"), source.url)

    if (!title || !dateText || !link) {
      return
    }

    const startAt = new Date(dateText)
    if (Number.isNaN(startAt.getTime())) {
      return
    }

    const description = selectors.description
      ? node.find(selectors.description).first().text().trim()
      : null
    const venueName = selectors.venue ? node.find(selectors.venue).first().text().trim() : null

    events.push({
      title,
      description,
      startAt,
      endAt: null,
      venueName,
      address: null,
      isFree: null,
      priceText: null,
      organizer: source.organizer,
      imageUrl: null,
      primaryUrl: link,
      sourceEventId: link,
    })
  })

  return events
}
