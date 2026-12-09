import { sendEmail } from "@/lib/email"
import { formatEventDateRange } from "@/lib/format-date"
import type { Event } from "@/generated/prisma/client"

const ADMIN_NOTIFICATION_EMAIL = "aarushig@mcciapune.com"

export async function notifyAdminOfNewEvent(event: Event): Promise<void> {
  const base = process.env.APP_BASE_URL ?? ""
  const eventUrl = `${base}/events/${event.slug}`
  const reviewUrl = `${base}/admin/review`

  const subject = event.needsReview
    ? `New event awaiting review: ${event.title}`
    : `New event added: ${event.title}`

  const html = `
    <p>A new event was just added to Pune AI Events.</p>
    <p>
      <strong>${event.title}</strong><br>
      ${formatEventDateRange(event.startAt, event.endAt)}<br>
      ${event.venueName ?? event.organizer ?? "Venue/organizer not set"}<br>
      Category: ${event.category}
    </p>
    <p><a href="${eventUrl}">View event</a></p>
    ${event.needsReview ? `<p>This event needs review before it's publicly visible: <a href="${reviewUrl}">Open the review queue</a>.</p>` : ""}
  `

  await sendEmail(ADMIN_NOTIFICATION_EMAIL, subject, html)
}
