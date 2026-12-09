import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { sendPushNotification } from "@/lib/push"

const REMINDER_LABELS: Record<string, string> = {
  before: "is coming up",
  leave_by: "— time to leave soon",
  deadline: "registration deadline is approaching",
  change: "has changed",
}

export async function GET(request: Request): Promise<Response> {
  const authHeader = request.headers.get("authorization")

  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const dueReminders = await prisma.reminder.findMany({
    where: { sentAt: null, remindAt: { lte: new Date() } },
    include: {
      event: { select: { id: true, slug: true, title: true } },
    },
  })

  let sent = 0

  for (const reminder of dueReminders) {
    const title = reminder.event?.title ?? "Event reminder"
    const label = REMINDER_LABELS[reminder.type] ?? "reminder"
    const body = `${title} ${label}`
    const url = reminder.event ? `/events/${reminder.event.slug}` : "/"

    await prisma.notification.create({
      data: {
        userId: reminder.userId,
        eventId: reminder.eventId,
        title: "Event reminder",
        body,
        url,
      },
    })

    const subscriptions = await prisma.pushSubscription.findMany({
      where: { userId: reminder.userId },
    })

    for (const subscription of subscriptions) {
      await sendPushNotification(subscription, { title: "Event reminder", body, url })
    }

    await prisma.reminder.update({
      where: { id: reminder.id },
      data: { sentAt: new Date() },
    })

    sent += 1
  }

  return NextResponse.json({ sent })
}
