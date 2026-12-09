import Link from "next/link"
import { getUnreadNotificationCount } from "@/lib/notifications"

export async function NotificationBell({ userId }: { userId: string }) {
  const unreadCount = await getUnreadNotificationCount(userId)

  return (
    <Link href="/notifications" className="relative">
      Notifications
      {unreadCount > 0 && (
        <span className="ml-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-xs text-white">
          {unreadCount}
        </span>
      )}
    </Link>
  )
}
