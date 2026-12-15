export interface RawEvent {
  title: string
  description?: string | null
  startAt: Date
  endAt?: Date | null
  venueName?: string | null
  address?: string | null
  isFree?: boolean | null
  priceText?: string | null
  organizer?: string | null
  imageUrl?: string | null
  primaryUrl: string
  sourceEventId: string
}

export interface IcsSourceConfig {
  type: "ics"
  name: string
  url: string
  organizer: string
}

export interface JsonLdSourceConfig {
  type: "json_ld"
  name: string
  url: string
  organizer: string
}

export interface HtmlListSelectors {
  item: string
  title: string
  link: string
  date: string
  description?: string
  venue?: string
}

export interface HtmlSourceConfig {
  type: "html"
  name: string
  url: string
  organizer: string
  selectors: HtmlListSelectors
}

export interface CommudleSourceConfig {
  type: "commudle"
  name: string
  url: string
  /** Only events whose venue address, community name or tags mention this city are kept — Commudle's public API has no location filter. */
  cityFilter: string
}

export interface LumaSourceConfig {
  type: "luma"
  name: string
  url: string
  /** The calendar's slug, e.g. "aaif-pune" for https://luma.com/aaif-pune */
  slug: string
  /** Only events whose venue city or name mention this city are kept — some Luma calendars cover multiple cities. */
  cityFilter: string
}

export type SourceConfig =
  | IcsSourceConfig
  | JsonLdSourceConfig
  | HtmlSourceConfig
  | CommudleSourceConfig
  | LumaSourceConfig
