import type { Metadata } from "next"
import { SubmitEventForm } from "@/components/submit/submit-event-form"

export const metadata: Metadata = {
  title: "Submit an event | Pune AI Events",
  description: "Know about an AI event in Pune we're missing? Submit it here.",
}

export default function SubmitPage() {
  return (
    <main className="mx-auto max-w-xl px-4 py-10">
      <h1 className="mb-2 text-2xl font-semibold">Submit an event</h1>
      <p className="mb-6 text-sm text-muted-foreground">
        Know about an AI event in Pune we&apos;re missing? Submit it below — an admin will review it
        before it goes live.
      </p>
      <SubmitEventForm />
    </main>
  )
}
