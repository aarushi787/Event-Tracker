"use client"

import Link from "next/link"
import type { CalendarItem } from "@/lib/calendar-events"
import { formatEventDateRange } from "@/lib/format-date"
import { categoryLabels, modeLabels } from "@/lib/event-meta"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { deletePersonalEventAction } from "@/lib/actions/personal-events"

interface EventDetailDialogProps {
  item: CalendarItem | null
  onClose: () => void
  isClashing: boolean
}

export function EventDetailDialog({ item, onClose, isClashing }: EventDetailDialogProps) {
  return (
    <Dialog open={item !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        {item && (
          <>
            <DialogHeader>
              <DialogTitle>{item.title}</DialogTitle>
              <DialogDescription>
                {formatEventDateRange(item.startAt, item.endAt)}
              </DialogDescription>
            </DialogHeader>

            {isClashing && (
              <Badge variant="destructive" className="w-fit">
                Clashes with another event on your calendar
              </Badge>
            )}

            {item.kind === "event" ? (
              <div className="space-y-2 text-sm">
                <div className="flex flex-wrap gap-2">
                  {item.category && (
                    <Badge variant="secondary">{categoryLabels[item.category]}</Badge>
                  )}
                  {item.mode && <Badge variant="outline">{modeLabels[item.mode]}</Badge>}
                  {item.almostFull && <Badge variant="destructive">Almost full</Badge>}
                </div>
                {item.venueName && (
                  <p className="text-muted-foreground">
                    {item.venueName}
                    {item.area ? `, ${item.area}` : ""}
                  </p>
                )}
                <p className="text-muted-foreground">
                  {item.isFree ? "Free" : item.priceText ?? "Paid"}
                </p>
              </div>
            ) : (
              <div className="space-y-2 text-sm">
                {item.location && <p className="text-muted-foreground">{item.location}</p>}
                {item.notes && <p className="text-muted-foreground">{item.notes}</p>}
              </div>
            )}

            <DialogFooter>
              {item.kind === "event" && item.slug && (
                <Button nativeButton={false} render={<Link href={`/events/${item.slug}`} />} variant="outline">
                  View event
                </Button>
              )}
              {item.kind === "personal" && (
                <Button
                  variant="destructive"
                  onClick={() => {
                    const personalEventId = item.id.replace("personal-", "")
                    void deletePersonalEventAction(personalEventId)
                    onClose()
                  }}
                >
                  Delete
                </Button>
              )}
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
