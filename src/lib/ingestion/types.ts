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

export type SourceConfig = IcsSourceConfig | JsonLdSourceConfig | HtmlSourceConfig
