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
  {
    type: "commudle",
    name: "commudle-pune",
    url: "https://www.commudle.com/events",
    cityFilter: "pune",
  },
  // Luma community calendars focused on or covering Pune. verified live:
  // AAIF's calendar currently has one confirmed upcoming Pune event (AAIF
  // Agentic AI Day, HPE Pune, verified via its own JSON payload); the other
  // three are Pune-named/focused community calendars with 0 upcoming events
  // right now (kept dormant, same precedent as the dormant Meetup groups
  // below — they may post events later).
  {
    type: "luma",
    name: "aaif-pune",
    url: "https://luma.com/aaif-pune",
    slug: "aaif-pune",
    cityFilter: "pune",
  },
  {
    type: "luma",
    name: "luma-pune-ai-community",
    url: "https://luma.com/puneaicommunity",
    slug: "puneaicommunity",
    cityFilter: "pune",
  },
  {
    type: "luma",
    name: "luma-ai-collective-pune",
    url: "https://luma.com/aicollectivepune",
    slug: "aicollectivepune",
    cityFilter: "pune",
  },
  {
    type: "luma",
    name: "luma-techbrewers-genai-pune",
    url: "https://luma.com/TBGenAI",
    slug: "TBGenAI",
    cityFilter: "pune",
  },
  // The three sources below are community-run aggregators (not single
  // communities), so `organizer` is only a fallback label for events whose
  // own feed/JSON-LD doesn't carry a specific organizer — json-ld sources
  // use the event's own `organizer.name` when present (see adapters/json-ld.ts).
  {
    type: "ics",
    name: "aipune-org",
    url: "https://aipune.org/events.ics",
    organizer: "AI Pune",
  },
  {
    type: "json_ld",
    name: "techsnap-pune",
    url: "https://techsnap.in/events/city/pune",
    organizer: "Techsnap Pune",
  },
  {
    type: "json_ld",
    name: "heapheaphurray-pune",
    url: "https://events.heapheaphurray.com/pune",
    organizer: "Heapheaphurray Pune",
  },
  {
    type: "json_ld",
    name: "stayhappening-pune",
    url: "https://stayhappening.com/pune-in--technology",
    organizer: "StayHappening Pune",
  },
  // Pune AI community Meetup groups below this point were verified live via
  // their .ics feed just before this list was written, same as the ones
  // above. Several currently publish 0 upcoming events — kept anyway, same
  // as other dormant groups already in this list: the feed activates
  // automatically once the group posts something, at no ongoing cost.
  {
    type: "ics",
    name: "meetup-ai-circle",
    url: "https://www.meetup.com/ai-circle-meetup-group/events/ical/",
    organizer: "AI Circle",
  },
  {
    type: "ics",
    name: "meetup-pune-ai-innovators-hub",
    url: "https://www.meetup.com/pune-ai-innovators-hub/events/ical/",
    organizer: "Pune AI Innovators Hub",
  },
  {
    type: "ics",
    name: "meetup-pune-ai-builders",
    url: "https://www.meetup.com/pune-ai-builders/events/ical/",
    organizer: "Pune AI Builders",
  },
  {
    type: "ics",
    name: "meetup-agentic-ai-community-pune",
    url: "https://www.meetup.com/agentic-ai-community-pune/events/ical/",
    organizer: "Agentic AI Community Pune",
  },
  {
    type: "ics",
    name: "meetup-generative-ai-user-group-pune",
    url: "https://www.meetup.com/generative-ai-user-group-pune/events/ical/",
    organizer: "Generative AI User Group",
  },
  {
    type: "ics",
    name: "meetup-azure-tech-community-pune",
    url: "https://www.meetup.com/azure-tech-community-pune/events/ical/",
    organizer: "Azure Tech Community Pune",
  },
  {
    type: "ics",
    name: "meetup-devday-pune",
    url: "https://www.meetup.com/devday_pune/events/ical/",
    organizer: "DevDay Pune",
  },
  {
    type: "ics",
    name: "meetup-pune-tech-community",
    url: "https://www.meetup.com/pune-tech-community/events/ical/",
    organizer: "Pune Tech Community",
  },
]
