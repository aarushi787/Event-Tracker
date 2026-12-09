"use client"

import { useActionState, useState } from "react"
import { createPersonalEventAction } from "@/lib/actions/personal-events"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

export function AddPersonalEventDialog() {
  const [open, setOpen] = useState(false)
  const [state, formAction, isPending] = useActionState(createPersonalEventAction, {})

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen)
        if (!nextOpen && !state.error) {
          window.location.reload()
        }
      }}
    >
      <DialogTrigger render={<Button size="sm" />}>Add personal event</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add personal event</DialogTitle>
        </DialogHeader>

        <form action={formAction} className="space-y-3">
          <div>
            <Label htmlFor="title">Title</Label>
            <Input id="title" name="title" required className="mt-1.5" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="startAt">Start</Label>
              <Input
                id="startAt"
                name="startAt"
                type="datetime-local"
                required
                className="mt-1.5"
              />
            </div>
            <div>
              <Label htmlFor="endAt">End</Label>
              <Input
                id="endAt"
                name="endAt"
                type="datetime-local"
                required
                className="mt-1.5"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="location">Location</Label>
            <Input id="location" name="location" className="mt-1.5" />
          </div>

          <div>
            <Label htmlFor="notes">Notes</Label>
            <Textarea id="notes" name="notes" className="mt-1.5" />
          </div>

          {state.error && <p className="text-sm text-destructive">{state.error}</p>}

          <DialogFooter>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Saving…" : "Save"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
