import Link from "next/link"
import { io } from "next/cache"
import { auth } from "@/auth"
import { logoutAction } from "@/lib/actions/auth"
import { Button } from "@/components/ui/button"

export async function SiteNav() {
  // auth() reads cookies() then synchronously generates a token value;
  // io() forces the suspend point before that read during prerendering.
  await io()
  const session = await auth()

  return (
    <nav className="flex items-center gap-4 text-sm text-muted-foreground">
      <Link href="/events">Events</Link>
      <Link href="/calendar">Calendar</Link>
      {session?.user && <Link href="/notes">Notes</Link>}
      {session?.user ? (
        <>
          <span className="hidden sm:inline">{session.user.email}</span>
          <form action={logoutAction}>
            <Button type="submit" variant="outline" size="sm">
              Log out
            </Button>
          </form>
        </>
      ) : (
        <>
          <Link href="/login">Log in</Link>
          <Button nativeButton={false} render={<Link href="/signup" />} size="sm">
            Sign up
          </Button>
        </>
      )}
    </nav>
  )
}
