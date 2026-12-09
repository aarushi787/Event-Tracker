import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { io } from "next/cache";
import { auth } from "@/auth";
import { getEventBySlug } from "@/lib/events";
import { getUserEvent } from "@/lib/user-events";
import { formatEventDateRange } from "@/lib/format-date";
import { categoryLabels, modeLabels } from "@/lib/event-meta";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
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
    <div className="mx-auto max-w-2xl px-4 py-10">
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

      <div className="flex flex-wrap gap-2">
        <Badge variant="secondary">{categoryLabels[event.category]}</Badge>
        <Badge variant="outline">{modeLabels[event.mode]}</Badge>
        {event.almostFull && <Badge variant="destructive">Almost full</Badge>}
        {event.status === "cancelled" && <Badge variant="destructive">Cancelled</Badge>}
      </div>

      <h1 className="mt-3 font-serif text-4xl leading-tight text-ink">{event.title}</h1>
      <p className="mt-2 font-mono text-[12px] text-stone">
        {formatEventDateRange(event.startAt, event.endAt)}
      </p>

      <Separator className="my-6 bg-rule" />

      <div className="space-y-4 text-sm">
        {event.venueName && (
          <div>
            <div className="font-medium">Venue</div>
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

        <div>
          <div className="font-medium">Price</div>
          <div className="text-muted-foreground">
            {event.isFree ? "Free" : event.priceText ?? "Paid"}
          </div>
        </div>

        {event.organizer && (
          <div>
            <div className="font-medium">Organizer</div>
            <div className="text-muted-foreground">{event.organizer}</div>
          </div>
        )}

        {speakers.length > 0 && (
          <div>
            <div className="font-medium">Speakers</div>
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
            <div className="font-medium">About</div>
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
      </div>

      <div className="mt-8 flex flex-wrap gap-2">
        <Button nativeButton={false} render={<a href={event.primaryUrl} target="_blank" rel="noopener noreferrer" />} size="lg">
          Register
        </Button>
        <Button
          nativeButton={false}
          render={<a href={`/api/events/${event.slug}/ics`} />}
          variant="outline"
          size="lg"
        >
          Add to calendar
        </Button>
      </div>

      <Separator className="my-6" />

      <Suspense fallback={<div className="h-9" />}>
        <EventStatusSection event={event} />
      </Suspense>

      <Suspense fallback={null}>
        <EventNotesSection eventId={event.id} slug={event.slug} />
      </Suspense>
    </div>
  );
}
