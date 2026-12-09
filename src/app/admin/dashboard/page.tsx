import type { Metadata } from "next"
import Link from "next/link"
import { io } from "next/cache"
import { prisma } from "@/lib/prisma"
import { requireAdmin } from "@/lib/admin"
import { StatCounter } from "@/components/stat-counter"

export const metadata: Metadata = {
  title: "Dashboard | Pune AI Events",
  description: "Admin dashboard: ingestion health, review backlog, and event stats.",
}

export const instant = false

export default async function AdminDashboardPage() {
  await io()
  await requireAdmin()

  const [
    totalEvents,
    upcomingEvents,
    needsReviewCount,
    totalUsers,
    categoryCounts,
    recentRuns,
  ] = await Promise.all([
    prisma.event.count(),
    prisma.event.count({ where: { startAt: { gte: new Date() }, status: { not: "cancelled" } } }),
    prisma.event.count({ where: { needsReview: true } }),
    prisma.user.count(),
    prisma.event.groupBy({ by: ["category"], _count: { category: true } }),
    prisma.ingestionRun.findMany({ orderBy: { startedAt: "desc" }, take: 10 }),
  ])

  return (
    <main className="mx-auto max-w-4xl px-4 py-12 sm:py-16">
      <h1 className="mb-8 font-serif text-3xl font-extrabold text-ink">Admin dashboard</h1>

      <div className="mb-12 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard label="Total events" value={totalEvents} delayMs={0} />
        <StatCard label="Upcoming" value={upcomingEvents} delayMs={80} />
        <StatCard
          label="Needs review"
          value={needsReviewCount}
          href="/admin/review"
          tone="danger"
          delayMs={160}
        />
        <StatCard label="Users" value={totalUsers} tone="green" delayMs={240} />
      </div>

      <section className="mb-12">
        <h2 className="mb-4 text-lg font-semibold text-ink">Events by category</h2>
        <ul className="grid grid-cols-2 gap-2 text-sm sm:grid-cols-3">
          {categoryCounts.map((row) => (
            <li
              key={row.category}
              className="rounded-md border border-rule bg-white/70 px-3 py-2 text-ink backdrop-blur-sm"
            >
              {row.category}:{" "}
              <span className="font-semibold text-terracotta">{row._count.category}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="glass-card p-0">
        <h2 className="px-6 pt-6 text-lg font-semibold text-ink">Recent ingestion runs</h2>
        {recentRuns.length === 0 ? (
          <p className="px-6 py-6 text-sm text-stone">No ingestion runs yet.</p>
        ) : (
          <table className="mt-4 w-full text-left text-sm">
            <thead>
              <tr className="border-y border-rule bg-cream text-[0.7rem] font-bold tracking-[0.08em] text-stone-subtle uppercase">
                <th className="px-6 py-3">Source</th>
                <th className="px-3 py-3">Started</th>
                <th className="px-3 py-3">Found</th>
                <th className="px-3 py-3">Created</th>
                <th className="px-3 py-3">Updated</th>
                <th className="px-3 py-3">Errors</th>
              </tr>
            </thead>
            <tbody>
              {recentRuns.map((run) => (
                <tr
                  key={run.id}
                  className="border-b border-rule text-ink transition-colors hover:bg-terracotta/[0.02]"
                >
                  <td className="px-6 py-3">{run.source}</td>
                  <td className="px-3 py-3">{run.startedAt.toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}</td>
                  <td className="px-3 py-3">{run.found}</td>
                  <td className="px-3 py-3">{run.created}</td>
                  <td className="px-3 py-3">{run.updated}</td>
                  <td className="px-3 py-3">{run.errors ? "yes" : "none"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </main>
  )
}

function StatCard({
  label,
  value,
  href,
  tone = "blue",
  delayMs = 0,
}: {
  label: string
  value: number
  href?: string
  tone?: "blue" | "green" | "danger"
  delayMs?: number
}) {
  const numberColor =
    tone === "green" ? "text-forest" : tone === "danger" ? "text-danger" : "text-terracotta"

  const content = (
    <div
      className="glass-card fade-in-up flex flex-col items-center gap-1 px-4 py-6 text-center"
      style={{ animationDelay: `${delayMs}ms` }}
    >
      <StatCounter value={value} className={`font-serif text-3xl font-extrabold ${numberColor}`} />
      <p className="text-[0.7rem] font-bold tracking-[0.08em] text-stone-subtle uppercase">
        {label}
      </p>
    </div>
  )
  return href ? <Link href={href}>{content}</Link> : content
}
