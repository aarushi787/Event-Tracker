import type { SourceConfig } from "@/lib/ingestion/types"

// Meetup publishes a public .ics feed per group at /<group>/events/ical/ —
// verified directly against https://www.meetup.com/pune-ai-group/events/ical/.
export const SOURCES: SourceConfig[] = [
  {
    type: "ics",
    name: "meetup-pune-ai-group",
    url: "https://www.meetup.com/pune-ai-group/events/ical/",
    organizer: "Pune AI Group",
  },
  {
    type: "ics",
    name: "meetup-women-in-ml-ds-pune",
    url: "https://www.meetup.com/women-in-ml-ds-pune/events/ical/",
    organizer: "Women in ML & DS Pune",
  },
  {
    type: "ics",
    name: "meetup-opensearch-pune",
    url: "https://www.meetup.com/opensearch-pune/events/ical/",
    organizer: "OpenSearch Pune",
  },
  {
    type: "ics",
    name: "meetup-pune-user-group",
    url: "https://www.meetup.com/pune-user-group/events/ical/",
    organizer: "Pune User Group",
  },
  {
    type: "json_ld",
    name: "gdg-pune",
    url: "https://gdg.community.dev/gdg-pune/",
    organizer: "GDG Pune",
  },
]
