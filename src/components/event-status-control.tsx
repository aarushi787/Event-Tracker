import Link from "next/link"
import { Star } from "lucide-react"
import { setEventStatusAction, toggleBookmarkAction } from "@/lib/actions/user-events"
import { Button } from "@/components/ui/button"
import type { UserEventStatus } from "@/generated/prisma/enums"

const STATUS_OPTIONS: { value: UserEventStatus; label: string }[] = [
  { value: "interested", label: "Interested" },
  { value: "registered", label: "Registered" },
  { value: "going", label: "Going" },
  { value: "attended", label: "Attended" },
]

interface EventStatusControlProps {
  eventId: string
  slug: string
  isLoggedIn: boolean
  currentStatus: UserEventStatus | null
  bookmarked: boolean
}

export function EventStatusControl({
  eventId,
  slug,
  isLoggedIn,
  currentStatus,
  bookmarked,
}: EventStatusControlProps) {
  if (!isLoggedIn) {
    return (
      <p className="text-sm text-muted-foreground">
        <Link href="/login" className="text-primary underline underline-offset-4">
          Log in
        </Link>{" "}
        to track your status for this event.
      </p>
    )
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {STATUS_OPTIONS.map((option) => (
        <form key={option.value} action={setEventStatusAction.bind(null, eventId, slug, option.value)}>
          <Button
            type="submit"
            size="sm"
            variant={currentStatus === option.value ? "default" : "outline"}
          >
            {option.label}
          </Button>
        </form>
      ))}

      <form action={toggleBookmarkAction.bind(null, eventId, slug)}>
        <Button type="submit" size="sm" variant={bookmarked ? "default" : "outline"}>
          <Star className={bookmarked ? "fill-current" : undefined} />
          {bookmarked ? "Bookmarked" : "Bookmark"}
        </Button>
      </form>
    </div>
  )
}
