const IST_TIME_ZONE = "Asia/Kolkata"

const dayFormatter = new Intl.DateTimeFormat("en-IN", {
  timeZone: IST_TIME_ZONE,
  weekday: "short",
  day: "2-digit",
  month: "short",
  year: "numeric",
})

const timeFormatter = new Intl.DateTimeFormat("en-IN", {
  timeZone: IST_TIME_ZONE,
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
})

const dayHeadingFormatter = new Intl.DateTimeFormat("en-IN", {
  timeZone: IST_TIME_ZONE,
  weekday: "long",
  day: "numeric",
  month: "long",
})

const dayKeyFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: IST_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
})

export function formatDayHeading(date: Date): string {
  return dayHeadingFormatter.format(date)
}

/** A stable `YYYY-MM-DD` key for the IST calendar day a date falls on. */
export function dayKey(date: Date): string {
  return dayKeyFormatter.format(date)
}

export function formatEventDateRange(startAt: Date, endAt: Date | null): string {
  const datePart = dayFormatter.format(startAt)
  const startTime = timeFormatter.format(startAt)

  if (!endAt) {
    return `${datePart} · ${startTime} IST`
  }

  const endTime = timeFormatter.format(endAt)
  const sameDay = dayFormatter.format(startAt) === dayFormatter.format(endAt)

  if (sameDay) {
    return `${datePart} · ${startTime} – ${endTime} IST`
  }

  return `${datePart} ${startTime} – ${dayFormatter.format(endAt)} ${endTime} IST`
}

export function formatShortDate(date: Date): string {
  return dayFormatter.format(date)
}
