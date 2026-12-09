import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { sendPushNotification } from "@/lib/push"
import { sendTelegramMessage } from "@/lib/telegram"

const REMINDER_LABELS: Record<string, string> = {
  before: "is coming up",
  leave_by: "— time to leave soon",
  deadline: "registration deadline is approaching",
  change: "has changed",
}

export async function GET(request: Request): Promise<Response> {
  const authHeader = request.headers.get("authorization")
  const cronSecret = process.env.CRON_SECRET

  if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const dueReminders = await prisma.reminder.findMany({
    where: { sentAt: null, remindAt: { lte: new Date() } },
    include: {
      event: { select: { id: true, slug: true, title: true } },
      user: { select: { telegramChatId: true } },
    },
  })

  let sent = 0

  for (const reminder of dueReminders) {
    // Claim the reminder atomically first: only a run that flips sentAt from
    // null wins the race, so a concurrent or retried invocation can't resend.
    const claim = await prisma.reminder.updateMany({
      where: { id: reminder.id, sentAt: null },
      data: { sentAt: new Date() },
    })
    if (claim.count === 0) {
      continue
    }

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

    if (reminder.user.telegramChatId) {
      const link = reminder.event
        ? `${process.env.APP_BASE_URL ?? ""}/events/${reminder.event.slug}`
        : process.env.APP_BASE_URL ?? ""
      await sendTelegramMessage(reminder.user.telegramChatId, `${body}\n${link}`)
    }

    sent += 1
  }

  return NextResponse.json({ sent })
}
