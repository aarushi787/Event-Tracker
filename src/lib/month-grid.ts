import { dayKey } from "@/lib/format-date"

export interface MonthGridDay {
  date: Date
  key: string
  inCurrentMonth: boolean
}

/** A Monday-start 6-week grid (42 days) covering the given month, in IST. */
export function buildMonthGrid(year: number, month: number): MonthGridDay[] {
  const firstOfMonth = new Date(Date.UTC(year, month, 1))
  const firstWeekday = firstOfMonth.getUTCDay() // 0 = Sunday
  const mondayOffset = (firstWeekday + 6) % 7
  const gridStart = new Date(Date.UTC(year, month, 1 - mondayOffset))

  return Array.from({ length: 42 }, (_, i) => {
    const date = new Date(gridStart)
    date.setUTCDate(gridStart.getUTCDate() + i)
    return {
      date,
      key: dayKey(date),
      inCurrentMonth: date.getUTCMonth() === month,
    }
  })
}
