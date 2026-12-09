import Link from "next/link"
import { Suspense } from "react"
import { io } from "next/cache"
import { auth } from "@/auth"
import { logoutAction } from "@/lib/actions/auth"
import { Button } from "@/components/ui/button"
import { NotificationBell } from "@/components/notifications/notification-bell"
import { PushSubscribeButton } from "@/components/push/push-subscribe-button"

export async function SiteNav() {
  // auth() reads cookies() then synchronously generates a token value;
  // io() forces the suspend point before that read during prerendering.
  await io()
  const session = await auth()

  return (
    <nav className="flex items-center gap-5 text-[13px] font-medium text-stone">
      <Link href="/events" className="hover:text-ink">
        Events
      </Link>
      <Link href="/calendar" className="hover:text-ink">
        Calendar
      </Link>
      <Link href="/map" className="hover:text-ink">
        Map
      </Link>
      <Link href="/submit" className="hover:text-ink">
        Submit event
      </Link>
      {session?.user && (
        <Link href="/notes" className="hover:text-ink">
          Notes
        </Link>
      )}
      {session?.user?.role === "admin" && (
        <>
          <Link href="/admin/review" className="hover:text-ink">
            Review
          </Link>
          <Link href="/admin/dashboard" className="hover:text-ink">
            Dashboard
          </Link>
        </>
      )}
      <div className="flex items-center gap-3">
        {session?.user ? (
          <>
            <Suspense fallback={<span>Notifications</span>}>
              <NotificationBell userId={session.user.id} />
            </Suspense>
            <PushSubscribeButton />
            <span className="hidden font-mono text-[11px] text-stone sm:inline">
              {session.user.email}
            </span>
            <form action={logoutAction}>
              <Button type="submit" variant="outline" size="sm" className="rounded-full">
                Log out
              </Button>
            </form>
          </>
        ) : (
          <>
            <Link href="/login" className="hover:text-ink">
              Log in
            </Link>
            <Button
              nativeButton={false}
              render={<Link href="/signup" />}
              size="sm"
              className="rounded-full"
            >
              Sign up
            </Button>
          </>
        )}
      </div>
    </nav>
  )
}
