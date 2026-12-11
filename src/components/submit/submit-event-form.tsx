"use client"

import { useActionState, useState } from "react"
import { submitEventAction, type SubmitEventResult } from "@/lib/actions/submissions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"

const initialState: SubmitEventResult = { ok: false }

export function SubmitEventForm() {
  const [state, formAction, isPending] = useActionState(submitEventAction, initialState)
  const [mode, setMode] = useState("in_person")
  const [isFree, setIsFree] = useState(true)

  if (state.ok) {
    return (
      <div className="rounded-lg border border-forest/15 bg-forest-soft p-6 text-sm text-forest">
        Thanks! Your event has been submitted and will appear once an admin reviews it.
      </div>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Event details</CardTitle>
        <CardDescription>Fill in what you know — an admin will review before it goes live.</CardDescription>
      </CardHeader>
      <CardContent>
    <form action={formAction} className="flex flex-col gap-4">
      <div>
        <Label htmlFor="title">Event title</Label>
        <Input id="title" name="title" required />
      </div>

      <div>
        <Label htmlFor="description">Description</Label>
        <Textarea id="description" name="description" rows={4} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="startAt">Start date &amp; time</Label>
          <Input id="startAt" name="startAt" type="datetime-local" required />
        </div>
        <div>
          <Label htmlFor="endAt">End date &amp; time (optional)</Label>
          <Input id="endAt" name="endAt" type="datetime-local" />
        </div>
      </div>

      <div>
        <Label htmlFor="mode">Mode</Label>
        <input type="hidden" name="mode" value={mode} />
        <Select value={mode} onValueChange={(v) => setMode(v ?? "in_person")}>
          <SelectTrigger id="mode" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="in_person">In-person</SelectItem>
            <SelectItem value="online">Online</SelectItem>
            <SelectItem value="hybrid">Hybrid</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="venueName">Venue name</Label>
          <Input id="venueName" name="venueName" />
        </div>
        <div>
          <Label htmlFor="address">Address</Label>
          <Input id="address" name="address" />
        </div>
      </div>

      <div className="flex items-center gap-2">
        <input type="hidden" name="isFree" value={isFree ? "on" : ""} />
        <Checkbox id="isFree" checked={isFree} onCheckedChange={(v) => setIsFree(v === true)} />
        <Label htmlFor="isFree">Free to attend</Label>
      </div>

      <div>
        <Label htmlFor="priceText">Price (if not free)</Label>
        <Input id="priceText" name="priceText" placeholder="e.g. ₹500" />
      </div>

      <div>
        <Label htmlFor="organizer">Organizer</Label>
        <Input id="organizer" name="organizer" />
      </div>

      <div>
        <Label htmlFor="primaryUrl">Event link (registration page, Meetup/Luma URL, etc.)</Label>
        <Input id="primaryUrl" name="primaryUrl" type="url" required placeholder="https://" />
      </div>

      <div>
        <Label htmlFor="submitterEmail">Your email (optional, for follow-up)</Label>
        <Input id="submitterEmail" name="submitterEmail" type="email" />
      </div>

      {state.error && <p className="text-sm text-destructive">{state.error}</p>}

      <Button type="submit" disabled={isPending} nativeButton>
        {isPending ? "Submitting…" : "Submit event"}
      </Button>
    </form>
      </CardContent>
    </Card>
  )
}
