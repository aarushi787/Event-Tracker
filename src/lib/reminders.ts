import { prisma } from "@/lib/prisma"

const MS_PER_HOUR = 1000 * 60 * 60
const AVERAGE_TRAVEL_SPEED_KMH = 20 // conservative average for Pune city traffic (two-wheeler/car mix)
const EARTH_RADIUS_KM = 6371

function haversineDistanceKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLng = ((lng2 - lng1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return EARTH_RADIUS_KM * c
}

interface EventForReminders {
  id: string
  startAt: Date
  registrationDeadline: Date | null
  lat: number | null
  lng: number | null
}

interface UserForReminders {
  homeLat: number | null
  homeLng: number | null
}

export async function scheduleEventReminders(
  userId: string,
  event: EventForReminders,
  user: UserForReminders,
): Promise<void> {
  await prisma.reminder.deleteMany({
    where: { userId, eventId: event.id, sentAt: null },
  })

  const reminders: { remindAt: Date; type: "before" | "leave_by" | "deadline" }[] = []

  const oneDayBefore = new Date(event.startAt.getTime() - 24 * MS_PER_HOUR)
  if (oneDayBefore.getTime() > Date.now()) {
    reminders.push({ remindAt: oneDayBefore, type: "before" })
  }

  const twoHoursBefore = new Date(event.startAt.getTime() - 2 * MS_PER_HOUR)
  if (twoHoursBefore.getTime() > Date.now()) {
    reminders.push({ remindAt: twoHoursBefore, type: "before" })
  }

  if (
    event.lat != null &&
    event.lng != null &&
    user.homeLat != null &&
    user.homeLng != null
  ) {
    const distanceKm = haversineDistanceKm(user.homeLat, user.homeLng, event.lat, event.lng)
    const travelHours = distanceKm / AVERAGE_TRAVEL_SPEED_KMH
    const leaveBy = new Date(event.startAt.getTime() - travelHours * MS_PER_HOUR)
    if (leaveBy.getTime() > Date.now()) {
      reminders.push({ remindAt: leaveBy, type: "leave_by" })
    }
  }

  if (event.registrationDeadline && event.registrationDeadline.getTime() > Date.now()) {
    const deadlineReminder = new Date(event.registrationDeadline.getTime() - 2 * MS_PER_HOUR)
    if (deadlineReminder.getTime() > Date.now()) {
      reminders.push({ remindAt: deadlineReminder, type: "deadline" })
    }
  }

  if (reminders.length === 0) return

  await prisma.reminder.createMany({
    data: reminders.map((reminder) => ({
      userId,
      eventId: event.id,
      remindAt: reminder.remindAt,
      type: reminder.type,
      channel: "push" as const,
    })),
  })
}

export async function cancelEventReminders(userId: string, eventId: string): Promise<void> {
  await prisma.reminder.deleteMany({
    where: { userId, eventId, sentAt: null },
  })
}
