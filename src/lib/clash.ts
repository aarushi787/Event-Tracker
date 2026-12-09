export interface TimeRange {
  id: string
  startAt: Date
  endAt: Date
}

export function findClashingIds(items: TimeRange[]): Set<string> {
  const clashing = new Set<string>()

  for (let i = 0; i < items.length; i += 1) {
    for (let j = i + 1; j < items.length; j += 1) {
      const a = items[i]
      const b = items[j]

      if (a.startAt < b.endAt && b.startAt < a.endAt) {
        clashing.add(a.id)
        clashing.add(b.id)
      }
    }
  }

  return clashing
}
