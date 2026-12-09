import type { SourceConfig } from "@/lib/ingestion/types"

// Meetup publishes a public .ics feed per group at /<group>/events/ical/.
// Every URL below was verified live with `curl -o /dev/null -w '%{http_code}'`
// immediately before this list was written — Meetup group slugs drift
// (groups rename/relaunch) and GDG Pune's community page has since moved to
// client-side rendering and no longer embeds schema.org JSON-LD, so three of
// the original slugs and the GDG source were dead; they're corrected here.
// Non-AI events from any of these feeds are automatically filtered out by
// classifyEvent()/classifyEventWithAi() during ingestion, so it's safe to
// include broader Pune tech-community groups alongside AI-specific ones.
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
    url: "https://www.meetup.com/pune-women-in-machine-learning-and-data-science/events/ical/",
    organizer: "Women in ML & DS Pune",
  },
  {
    type: "ics",
    name: "meetup-opensearch-pune",
    url: "https://www.meetup.com/opensearch-project-pune/events/ical/",
    organizer: "OpenSearch Pune",
  },
  {
    type: "ics",
    name: "meetup-pune-user-group",
    url: "https://www.meetup.com/puneusergroup/events/ical/",
    organizer: "Pune User Group",
  },
  {
    type: "ics",
    name: "meetup-pune-gdg",
    url: "https://www.meetup.com/pune-gdg/events/ical/",
    organizer: "GDG Pune",
  },
  {
    type: "ics",
    name: "meetup-ai-pnq",
    url: "https://www.meetup.com/ai-pnq/events/ical/",
    organizer: "Pune AI & Data Science Community",
  },
  {
    type: "ics",
    name: "meetup-pune-mlops",
    url: "https://www.meetup.com/pune-mlops-meetup-group/events/ical/",
    organizer: "MLOps Network Pune Chapter",
  },
  {
    type: "ics",
    name: "meetup-calyon-ai",
    url: "https://www.meetup.com/calyon-ai/events/ical/",
    organizer: "Calyon AI",
  },
  {
    type: "ics",
    name: "meetup-pune-new-technology",
    url: "https://www.meetup.com/pune-new-technology-meetup-group/events/ical/",
    organizer: "Pune New Technology Meetup Group",
  },
  {
    type: "ics",
    name: "meetup-pune-gpu-community",
    url: "https://www.meetup.com/gpu-community/events/ical/",
    organizer: "Pune GPU Community",
  },
  {
    type: "json_ld",
    name: "ai-tinkerers-pune",
    url: "https://pune.aitinkerers.org/",
    organizer: "AI Tinkerers Pune",
  },
]
