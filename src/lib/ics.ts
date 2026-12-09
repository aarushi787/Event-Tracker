function foldLine(line: string): string {
  // RFC 5545 requires folding lines longer than 75 octets with a leading space.
  if (line.length <= 75) return line
  const chunks: string[] = []
  let rest = line
  while (rest.length > 75) {
    chunks.push(rest.slice(0, 75))
    rest = " " + rest.slice(75)
  }
  chunks.push(rest)
  return chunks.join("\r\n")
}

function escapeText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\n/g, "\\n")
}

function formatDateUtc(date: Date): string {
  return date.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z"
}

export interface IcsEventInput {
  uid: string
  title: string
  description?: string | null
  location?: string | null
  startAt: Date
  endAt?: Date | null
  url?: string | null
}

function buildVEvent(event: IcsEventInput, now: Date): string {
  const lines = [
    "BEGIN:VEVENT",
    `UID:${event.uid}`,
    `DTSTAMP:${formatDateUtc(now)}`,
    `DTSTART:${formatDateUtc(event.startAt)}`,
    `DTEND:${formatDateUtc(event.endAt ?? new Date(event.startAt.getTime() + 60 * 60 * 1000))}`,
    `SUMMARY:${escapeText(event.title)}`,
  ]
  if (event.description) lines.push(`DESCRIPTION:${escapeText(event.description)}`)
  if (event.location) lines.push(`LOCATION:${escapeText(event.location)}`)
  if (event.url) lines.push(`URL:${escapeText(event.url)}`)
  lines.push("END:VEVENT")
  return lines.map(foldLine).join("\r\n")
}

export function buildIcsCalendar(events: IcsEventInput[], calendarName: string): string {
  const now = new Date()
  const body = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Pune AI Events//EN",
    "CALSCALE:GREGORIAN",
    `X-WR-CALNAME:${escapeText(calendarName)}`,
    ...events.map((event) => buildVEvent(event, now)),
    "END:VCALENDAR",
  ]
  return body.join("\r\n") + "\r\n"
}
