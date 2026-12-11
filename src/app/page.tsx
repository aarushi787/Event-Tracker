import Link from "next/link";
import { getUpcomingEvents, getHomeStats } from "@/lib/events";
import { formatShortDate } from "@/lib/format-date";
import { categoryLabels } from "@/lib/event-meta";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const instant = false;

export default async function Home() {
  const [events, stats] = await Promise.all([getUpcomingEvents(), getHomeStats()]);
  const featured = events.slice(0, 4);

  return (
    <>
      <div className="cta-banner mx-4 mt-6 flex flex-col items-center justify-center px-4 py-24 text-center sm:mx-6">
        <p className="font-mono text-[11px] uppercase tracking-widest text-white/80 mb-3">
          Pune's AI events, in one place
        </p>
        <h1 className="font-serif text-5xl leading-tight text-white sm:text-6xl">
          Discover. Register. Attend.
        </h1>
        <p className="mt-4 max-w-xl text-lg text-white/85">
          Meetups, conferences, workshops, hackathons and more — automatically
          discovered, de-duplicated, and kept up to date. One tap through to
          the original registration link.
        </p>
        <div className="mt-8 flex gap-4">
          <Button
            nativeButton={false}
            render={<Link href="/events" />}
            size="lg"
            className="rounded-full bg-white text-terracotta hover:-translate-y-0.5 hover:bg-white/90"
          >
            Browse events
          </Button>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-3 gap-4 sm:gap-6">
          <div className="text-center">
            <p className="font-serif text-4xl font-extrabold text-terracotta">{stats.upcomingCount}</p>
            <p className="mt-1 font-mono text-[11px] uppercase tracking-widest text-stone">
              Upcoming events
            </p>
          </div>
          <div className="text-center">
            <p className="font-serif text-4xl font-extrabold text-terracotta">{stats.organizerCount}</p>
            <p className="mt-1 font-mono text-[11px] uppercase tracking-widest text-stone">
              Organizers
            </p>
          </div>
          <div className="text-center">
            <p className="font-serif text-4xl font-extrabold text-terracotta">{stats.categoryCount}</p>
            <p className="mt-1 font-mono text-[11px] uppercase tracking-widest text-stone">
              Categories
            </p>
          </div>
        </div>

        {featured.length > 0 && (
          <div className="mt-14">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl text-ink">Happening soon</h2>
              <Link href="/events" className="text-sm font-semibold text-terracotta hover:underline">
                View all →
              </Link>
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {featured.map((event) => (
                <Link key={event.id} href={`/events/${event.slug}`}>
                  <Card className="h-full bg-cream">
                    <CardHeader>
                      <span className="font-mono text-[11px] text-stone">
                        {formatShortDate(event.startAt)}
                      </span>
                      <CardTitle className="font-serif text-lg leading-snug text-ink">
                        {event.title}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <Badge variant="secondary">{categoryLabels[event.category]}</Badge>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
