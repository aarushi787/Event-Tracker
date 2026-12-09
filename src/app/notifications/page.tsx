import Link from "next/link"
import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { io } from "next/cache"
import { auth } from "@/auth"
import { getUserNotifications } from "@/lib/notifications"
import { Button } from "@/components/ui/button"
import { markAllNotificationsReadAction, markNotificationReadAction } from "@/lib/actions/notifications"

export const metadata: Metadata = {
  title: "Notifications | Pune AI Events",
  description: "Your reminders and event update notifications.",
}

export const instant = false

export default async function NotificationsPage() {
  await io()
  const session = await auth()

  if (!session?.user) {
    redirect("/login")
  }

  const notifications = await getUserNotifications(session.user.id)

  return (
    <main className="mx-auto max-w-2xl px-4 py-12 sm:py-16">
      <div className="mb-8 flex items-center justify-between">
        <h1 className="font-serif text-3xl font-extrabold text-ink">Notifications</h1>
        <form action={markAllNotificationsReadAction}>
          <Button type="submit" variant="outline" size="sm">
            Mark all read
          </Button>
        </form>
      </div>

      {notifications.length === 0 ? (
        <p className="rounded-md border border-rule bg-cream px-4 py-3 text-sm text-stone">
          No notifications yet.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {notifications.map((notification, index) => (
            <li
              key={notification.id}
              className={`glass-card fade-in-up p-4 ${notification.readAt ? "" : "border-terracotta/25 bg-terracotta-soft/40"}`}
              style={{ animationDelay: `${index * 80}ms` }}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-semibold text-ink">{notification.title}</p>
                  <p className="text-sm text-stone">{notification.body}</p>
                  {notification.url && (
                    <Link href={notification.url} className="text-sm text-terracotta underline">
                      View
                    </Link>
                  )}
                </div>
                {!notification.readAt && (
                  <form action={markNotificationReadAction.bind(null, notification.id)}>
                    <Button type="submit" variant="ghost" size="sm">
                      Mark read
                    </Button>
                  </form>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
