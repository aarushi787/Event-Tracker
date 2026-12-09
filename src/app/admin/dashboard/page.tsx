import type { Metadata } from "next"
import Link from "next/link"
import { io } from "next/cache"
import { prisma } from "@/lib/prisma"
import { requireAdmin } from "@/lib/admin"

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
    <main className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="mb-6 text-2xl font-semibold">Admin dashboard</h1>

      <div className="mb-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard label="Total events" value={totalEvents} />
        <StatCard label="Upcoming" value={upcomingEvents} />
        <StatCard label="Needs review" value={needsReviewCount} href="/admin/review" />
        <StatCard label="Users" value={totalUsers} />
      </div>

      <section className="mb-10">
        <h2 className="mb-3 text-lg font-medium">Events by category</h2>
        <ul className="grid grid-cols-2 gap-2 text-sm sm:grid-cols-3">
          {categoryCounts.map((row) => (
            <li key={row.category} className="rounded-md border px-3 py-2">
              {row.category}: <span className="font-medium">{row._count.category}</span>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-medium">Recent ingestion runs</h2>
        {recentRuns.length === 0 ? (
          <p className="text-sm text-muted-foreground">No ingestion runs yet.</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b text-muted-foreground">
                <th className="py-2">Source</th>
                <th className="py-2">Started</th>
                <th className="py-2">Found</th>
                <th className="py-2">Created</th>
                <th className="py-2">Updated</th>
                <th className="py-2">Errors</th>
              </tr>
            </thead>
            <tbody>
              {recentRuns.map((run) => (
                <tr key={run.id} className="border-b">
                  <td className="py-2">{run.source}</td>
                  <td className="py-2">{run.startedAt.toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}</td>
                  <td className="py-2">{run.found}</td>
                  <td className="py-2">{run.created}</td>
                  <td className="py-2">{run.updated}</td>
                  <td className="py-2">{run.errors ? "yes" : "none"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </main>
  )
}

function StatCard({ label, value, href }: { label: string; value: number; href?: string }) {
  const content = (
    <div className="rounded-lg border p-4">
      <p className="text-2xl font-semibold">{value}</p>
      <p className="text-sm text-muted-foreground">{label}</p>
    </div>
  )
  return href ? <Link href={href}>{content}</Link> : content
}
