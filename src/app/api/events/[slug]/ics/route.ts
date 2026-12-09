import { getEventBySlug } from "@/lib/events"
import { buildIcsCalendar } from "@/lib/ics"

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> }
): Promise<Response> {
  const { slug } = await params
  const event = await getEventBySlug(slug)

  if (!event) {
    return new Response("Not found", { status: 404 })
  }

  const ics = buildIcsCalendar(
    [
      {
        uid: `event-${event.id}@pune-ai-events`,
        title: event.title,
        description: event.description,
        location: event.venueName ?? event.address,
        startAt: event.startAt,
        endAt: event.endAt,
        url: event.primaryUrl,
      },
    ],
    event.title
  )

  return new Response(ics, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="${event.slug}.ics"`,
    },
  })
}
