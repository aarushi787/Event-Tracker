import { prisma } from "@/lib/prisma"
import { verifyCalendarToken } from "@/lib/calendar-token"
import { buildIcsCalendar, type IcsEventInput } from "@/lib/ics"

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ token: string }> }
): Promise<Response> {
  const { token } = await params
  const userId = verifyCalendarToken(token)

  if (!userId) {
    return new Response("Invalid or expired calendar link.", { status: 401 })
  }

  const [userEvents, personalEvents] = await Promise.all([
    prisma.userEvent.findMany({
      where: { userId, status: { in: ["registered", "going"] } },
      include: { event: true },
    }),
    prisma.personalEvent.findMany({ where: { userId } }),
  ])

  const items: IcsEventInput[] = [
    ...userEvents
      .filter((ue) => !ue.event.needsReview)
      .map((ue) => ({
        uid: `event-${ue.event.id}@pune-ai-events`,
        title: ue.event.title,
        description: ue.event.description,
        location: ue.event.venueName ?? ue.event.address,
        startAt: ue.event.startAt,
        endAt: ue.event.endAt,
        url: ue.event.primaryUrl,
      })),
    ...personalEvents.map((pe) => ({
      uid: `personal-${pe.id}@pune-ai-events`,
      title: pe.title,
      description: pe.notes,
      location: pe.location,
      startAt: pe.startAt,
      endAt: pe.endAt,
    })),
  ]

  const ics = buildIcsCalendar(items, "My Pune AI Events")

  return new Response(ics, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="my-pune-ai-events.ics"',
    },
  })
}
