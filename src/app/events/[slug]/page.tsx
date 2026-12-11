import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { io } from "next/cache";
import { auth } from "@/auth";
import Link from "next/link";
import { getEventBySlug, getRelatedEvents } from "@/lib/events";
import { getUserEvent } from "@/lib/user-events";
import { formatEventDateRange, formatShortDate } from "@/lib/format-date";
import { categoryLabels, modeLabels } from "@/lib/event-meta";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent } from "@/components/ui/card";
import { AddToCalendarButton } from "@/components/calendar/add-to-calendar-button";
import { EventStatusControl } from "@/components/event-status-control";
import { EventNotesSection } from "@/components/notes/event-notes-section";
import type { Event } from "@/generated/prisma/client";

interface EventStatusSectionProps {
  event: Event;
}

async function EventStatusSection({ event }: EventStatusSectionProps) {
  await io();
  const session = await auth();
  const userEvent = session?.user
    ? await getUserEvent(session.user.id, event.id)
    : null;

  return (
    <EventStatusControl
      eventId={event.id}
      slug={event.slug}
      isLoggedIn={Boolean(session?.user)}
      currentStatus={userEvent?.status ?? null}
      bookmarked={userEvent?.bookmarked ?? false}
    />
  );
}

interface Speaker {
  name: string;
  title: string;
}

function parseSpeakers(speakers: unknown): Speaker[] {
  if (!Array.isArray(speakers)) {
    return [];
  }

  return speakers.filter(
    (speaker): speaker is Speaker =>
      typeof speaker === "object" &&
      speaker !== null &&
      "name" in speaker &&
      "title" in speaker
  );
}

interface EventPageProps {
  params: Promise<{ slug: string }>;
}

// Event detail is looked up by a dynamic slug with no generateStaticParams,
// so there is no static shell worth prerendering here.
export const instant = false;

export async function generateMetadata({
  params,
}: EventPageProps): Promise<Metadata> {
  const { slug } = await params;
  const event = await getEventBySlug(slug);

  if (!event) {
    return { title: "Event not found | Pune AI Events" };
  }

  return {
    title: `${event.title} | Pune AI Events`,
    description: event.description ?? undefined,
    openGraph: {
      title: event.title,
      description: event.description ?? undefined,
      images: event.imageUrl ? [event.imageUrl] : undefined,
    },
  };
}

export default async function EventPage({ params }: EventPageProps) {
  const { slug } = await params;
  const event = await getEventBySlug(slug);

  if (!event) {
    notFound();
  }

  const speakers = parseSpeakers(event.speakers);
  const relatedEvents = await getRelatedEvents(event);
  const mapsUrl =
    event.lat != null && event.lng != null
      ? `https://www.google.com/maps/search/?api=1&query=${event.lat},${event.lng}`
      : event.address
        ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.address)}`
        : null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: event.title,
    startDate: event.startAt.toISOString(),
    endDate: event.endAt?.toISOString(),
    eventAttendanceMode:
      event.mode === "online"
        ? "https://schema.org/OnlineEventAttendanceMode"
        : event.mode === "hybrid"
          ? "https://schema.org/MixedEventAttendanceMode"
          : "https://schema.org/OfflineEventAttendanceMode",
    location: event.venueName
      ? { "@type": "Place", name: event.venueName, address: event.address }
      : undefined,
    description: event.description,
    organizer: event.organizer ? { "@type": "Organization", name: event.organizer } : undefined,
    image: event.imageUrl ? [event.imageUrl] : undefined,
    url: event.primaryUrl,
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          // JSON.stringify doesn't escape "<", so an event field containing
          // "</script>" could otherwise break out of this tag and inject a
          // real <script>; < keeps it valid JSON while making that
          // impossible.
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          {event.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element --
            // imageUrl comes from arbitrary external/submitted sources;
            // next/image would need a broad remote-pattern allowlist,
            // making the server-side optimizer fetch attacker-influenced
            // URLs (SSRF risk). A plain client-fetched <img> avoids that.
            <img
              src={event.imageUrl}
              alt={event.title}
              className="h-64 w-full rounded-2xl border border-rule object-cover sm:h-80"
            />
          ) : (
            <div className="flex h-64 w-full items-center justify-center rounded-2xl border border-rule bg-sand sm:h-80">
              <span className="font-serif text-4xl font-extrabold text-stone/50">
                {categoryLabels[event.category]}
              </span>
            </div>
          )}

          <div className="mt-6 flex flex-wrap gap-2">
            <Badge variant="secondary">{categoryLabels[event.category]}</Badge>
            <Badge variant="outline">{modeLabels[event.mode]}</Badge>
            {event.almostFull && <Badge variant="destructive">Almost full</Badge>}
            {event.status === "cancelled" && <Badge variant="destructive">Cancelled</Badge>}
          </div>

          <h1 className="mt-3 font-serif text-3xl leading-tight text-ink sm:text-4xl">
            {event.title}
          </h1>
          <p className="mt-2 font-mono text-[12px] text-stone">
            {formatEventDateRange(event.startAt, event.endAt)}
          </p>

          <Card className="mt-6">
            <CardContent className="space-y-5 text-sm">
              {event.venueName && (
                <div>
                  <div className="font-medium text-ink">Venue</div>
                  <div className="text-muted-foreground">
                    {event.venueName}
                    {event.address ? `, ${event.address}` : ""}
                  </div>
                  {mapsUrl && (
                    <a
                      href={mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary underline underline-offset-4"
                    >
                      Open in Google Maps
                    </a>
                  )}
                </div>
              )}

              {event.organizer && (
                <div>
                  <div className="font-medium text-ink">Organizer</div>
                  <div className="text-muted-foreground">{event.organizer}</div>
                </div>
              )}

              {speakers.length > 0 && (
                <div>
                  <div className="font-medium text-ink">Speakers</div>
                  <ul className="text-muted-foreground">
                    {speakers.map((speaker) => (
                      <li key={speaker.name}>
                        {speaker.name} — {speaker.title}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {event.description && (
                <div>
                  <div className="font-medium text-ink">About</div>
                  <p className="text-muted-foreground">{event.description}</p>
                </div>
              )}

              {event.topics.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {event.topics.map((topic) => (
                    <Badge key={topic} variant="outline">
                      {topic}
                    </Badge>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {relatedEvents.length > 0 && (
            <div className="mt-8">
              <h2 className="font-serif text-xl text-ink">You might also like</h2>
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                {relatedEvents.map((related) => (
                  <Link key={related.id} href={`/events/${related.slug}`}>
                    <Card className="h-full bg-cream">
                      <CardContent className="space-y-1">
                        <span className="font-mono text-[11px] text-stone">
                          {formatShortDate(related.startAt)}
                        </span>
                        <p className="font-serif text-base leading-snug text-ink">{related.title}</p>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            </div>
          )}

          <Suspense fallback={null}>
            <EventNotesSection eventId={event.id} slug={event.slug} />
          </Suspense>
        </div>

        <div className="lg:col-span-1">
          <Card className="lg:sticky lg:top-24">
            <CardContent className="space-y-4">
              <div>
                <div className="text-xs font-medium tracking-wide text-stone uppercase">Price</div>
                <div className="mt-0.5 text-lg font-semibold text-ink">
                  {event.isFree ? "Free" : event.priceText ?? "Paid"}
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <Button
                  nativeButton={false}
                  render={<a href={event.primaryUrl} target="_blank" rel="noopener noreferrer" />}
                  size="lg"
                  className="w-full"
                >
                  Register
                </Button>
                <AddToCalendarButton
                  slug={event.slug}
                  title={event.title}
                  description={event.description}
                  location={event.venueName ?? event.address}
                  startAt={event.startAt.toISOString()}
                  endAt={event.endAt?.toISOString()}
                />
              </div>

              <Separator />

              <Suspense fallback={<div className="h-9" />}>
                <EventStatusSection event={event} />
              </Suspense>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
