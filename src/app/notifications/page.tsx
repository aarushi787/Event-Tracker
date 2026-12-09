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
    <main className="mx-auto max-w-2xl px-4 py-10">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Notifications</h1>
        <form action={markAllNotificationsReadAction}>
          <Button type="submit" variant="outline" size="sm">
            Mark all read
          </Button>
        </form>
      </div>

      {notifications.length === 0 ? (
        <p className="text-sm text-muted-foreground">No notifications yet.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {notifications.map((notification) => (
            <li
              key={notification.id}
              className={`rounded-lg border p-4 ${notification.readAt ? "bg-background" : "bg-muted"}`}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-medium">{notification.title}</p>
                  <p className="text-sm text-muted-foreground">{notification.body}</p>
                  {notification.url && (
                    <Link href={notification.url} className="text-sm underline">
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
