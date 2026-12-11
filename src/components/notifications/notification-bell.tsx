import Link from "next/link"
import { Bell } from "lucide-react"
import { getUnreadNotificationCount } from "@/lib/notifications"

export async function NotificationBell({ userId }: { userId: string }) {
  const unreadCount = await getUnreadNotificationCount(userId)

  return (
    <Link
      href="/notifications"
      title="Notifications"
      aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : "Notifications"}
      className="relative flex size-11 items-center justify-center rounded-full text-stone hover:bg-sand hover:text-ink"
    >
      <Bell className="size-4" />
      {unreadCount > 0 && (
        <span className="absolute top-0.5 right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-terracotta px-1 text-[10px] font-semibold text-cream">
          {unreadCount}
        </span>
      )}
    </Link>
  )
}
