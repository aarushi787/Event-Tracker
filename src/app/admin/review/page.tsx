import type { Metadata } from "next"
import { io } from "next/cache"
import { prisma } from "@/lib/prisma"
import { requireAdmin } from "@/lib/admin"
import { categoryLabels, modeLabels } from "@/lib/event-meta"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { approveEventAction, rejectEventAction, updateReviewedEventAction } from "@/lib/actions/admin-review"

export const metadata: Metadata = {
  title: "Review queue | Pune AI Events",
  description: "Admin queue of events awaiting review.",
}

export const instant = false

export default async function AdminReviewPage() {
  await io()
  await requireAdmin()

  const events = await prisma.event.findMany({
    where: { needsReview: true },
    orderBy: { createdAt: "desc" },
    include: { sources: { select: { sourceName: true, sourceUrl: true } } },
  })

  return (
    <main className="mx-auto max-w-3xl px-4 py-12 sm:py-16">
      <h1 className="mb-8 font-serif text-3xl font-extrabold text-ink">
        Review queue ({events.length})
      </h1>

      {events.length === 0 ? (
        <p className="rounded-md border border-forest/15 bg-forest-soft px-4 py-3 text-sm text-forest">
          Nothing needs review right now.
        </p>
      ) : (
        <ul className="flex flex-col gap-4">
          {events.map((event, index) => (
            <li
              key={event.id}
              className="glass-card fade-in-up p-6"
              style={{ animationDelay: `${index * 80}ms` }}
            >
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <h2 className="font-serif text-lg font-bold text-ink">{event.title}</h2>
                <Badge variant="secondary">{categoryLabels[event.category]}</Badge>
                <Badge variant="outline">{modeLabels[event.mode]}</Badge>
                <Badge variant="outline">conf. {Math.round(event.aiConfidence * 100)}%</Badge>
              </div>
              <p className="mb-1 text-sm text-stone">
                {event.startAt.toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}
                {event.venueName ? ` · ${event.venueName}` : ""}
              </p>
              {event.description && (
                <p className="mb-2 line-clamp-3 text-sm text-stone">{event.description}</p>
              )}
              <p className="mb-3 text-xs text-stone-subtle">
                Source: {event.sources.map((s) => s.sourceName).join(", ") || "unknown"} ·{" "}
                <a
                  href={event.primaryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-terracotta underline"
                >
                  {event.primaryUrl}
                </a>
              </p>
              <form
                action={updateReviewedEventAction.bind(null, event.id)}
                className="mb-3 flex flex-wrap items-center gap-2"
              >
                <select
                  name="category"
                  defaultValue={event.category}
                  className="h-8 rounded-md border border-rule bg-white px-2 text-xs text-ink"
                >
                  {Object.entries(categoryLabels).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
                <select
                  name="mode"
                  defaultValue={event.mode}
                  className="h-8 rounded-md border border-rule bg-white px-2 text-xs text-ink"
                >
                  {Object.entries(modeLabels).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
                <Button type="submit" size="sm" variant="secondary" nativeButton>
                  Save &amp; approve
                </Button>
              </form>
              <div className="flex gap-2">
                <form action={approveEventAction.bind(null, event.id)}>
                  <Button type="submit" size="sm" nativeButton>
                    Approve as-is
                  </Button>
                </form>
                <form action={rejectEventAction.bind(null, event.id)}>
                  <Button type="submit" size="sm" variant="destructive" nativeButton>
                    Reject
                  </Button>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
