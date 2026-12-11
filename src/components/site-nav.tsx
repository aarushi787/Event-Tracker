import Link from "next/link"
import { Suspense } from "react"
import { Menu } from "lucide-react"
import { io } from "next/cache"
import { auth } from "@/auth"
import { Button } from "@/components/ui/button"
import { NotificationBell } from "@/components/notifications/notification-bell"
import { PushSubscribeButton } from "@/components/push/push-subscribe-button"
import { ThemeToggle } from "@/components/theme-toggle"

const PRIMARY_LINKS = [
  { href: "/events", label: "Events" },
  { href: "/calendar", label: "Calendar" },
  { href: "/map", label: "Map" },
  { href: "/submit", label: "Submit event" },
]

export async function SiteNav() {
  // auth() reads cookies() then synchronously generates a token value;
  // io() forces the suspend point before that read during prerendering.
  await io()
  const session = await auth()
  const isAdmin = session?.user?.role === "admin"

  const navLinks = (
    <>
      {PRIMARY_LINKS.map((link) => (
        <Link key={link.href} href={link.href} className="hover:text-ink">
          {link.label}
        </Link>
      ))}
      {session?.user && (
        <>
          <Link href="/notes" className="hover:text-ink">
            Notes
          </Link>
          <Link href="/settings" className="hover:text-ink">
            Settings
          </Link>
        </>
      )}
      {isAdmin && (
        <>
          <Link href="/admin/review" className="hover:text-ink">
            Review
          </Link>
          <Link href="/admin/dashboard" className="hover:text-ink">
            Dashboard
          </Link>
        </>
      )}
    </>
  )

  const accountActions = session?.user ? (
    <>
      <span
        title={session.user.email ?? undefined}
        className="hidden size-7 items-center justify-center rounded-full bg-sand font-mono text-[11px] font-semibold text-ink md:inline-flex"
      >
        {(session.user.email ?? "?").slice(0, 1).toUpperCase()}
      </span>
      <Suspense fallback={<span className="font-mono text-[11px] text-stone">Notifications</span>}>
        <NotificationBell userId={session.user.id} />
      </Suspense>
      <PushSubscribeButton />
    </>
  ) : (
    <Button
      nativeButton={false}
      render={<Link href="/login" />}
      size="sm"
      variant="outline"
      className="rounded-full"
    >
      Log in
    </Button>
  )

  return (
    <nav className="flex items-center gap-2 text-[13px] font-medium text-stone">
      <div className="hidden items-center gap-5 md:flex">{navLinks}</div>
      <div className="hidden items-center gap-2 md:ml-5 md:flex">
        {accountActions}
        <ThemeToggle />
      </div>

      <details className="group relative md:hidden">
        <summary
          className="flex size-11 list-none items-center justify-center rounded-full hover:bg-sand hover:text-ink [&::-webkit-details-marker]:hidden"
          aria-label="Open menu"
        >
          <Menu className="size-5" />
        </summary>
        <div className="absolute top-full right-0 z-50 mt-2 flex w-56 flex-col gap-1 rounded-2xl border border-rule bg-white p-3 shadow-[0_8px_24px_rgba(0,0,0,0.1)]">
          <div className="flex flex-col gap-1">{navLinks}</div>
          {session?.user && (
            <p className="mt-2 truncate border-t border-rule pt-2 font-mono text-[11px] text-stone">
              {session.user.email}
            </p>
          )}
          <div className="mt-1 flex flex-wrap items-center gap-2">
            {accountActions}
            <ThemeToggle />
          </div>
        </div>
      </details>
    </nav>
  )
}
