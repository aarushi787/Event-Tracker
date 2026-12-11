"use client"

import { useEffect, useRef, useState } from "react"

interface AddToCalendarButtonProps {
  slug: string
  title: string
  description?: string | null
  location?: string | null
  startAt: string
  endAt?: string | null
}

function toGoogleDate(iso: string): string {
  return iso.replace(/[-:]/g, "").split(".")[0] + "Z"
}

export function AddToCalendarButton({
  slug,
  title,
  description,
  location,
  startAt,
  endAt,
}: AddToCalendarButtonProps) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return

    function handlePointerDown(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false)
      }
    }

    document.addEventListener("mousedown", handlePointerDown)
    document.addEventListener("keydown", handleKeyDown)
    return () => {
      document.removeEventListener("mousedown", handlePointerDown)
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [open])

  const start = toGoogleDate(startAt)
  const end = toGoogleDate(endAt ?? startAt)
  const googleUrl = `https://calendar.google.com/calendar/render?${new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates: `${start}/${end}`,
    ...(description ? { details: description } : {}),
    ...(location ? { location } : {}),
  }).toString()}`

  const outlookUrl = `https://outlook.live.com/calendar/0/deeplink/compose?${new URLSearchParams({
    path: "/calendar/action/compose",
    rru: "addevent",
    subject: title,
    startdt: startAt,
    enddt: endAt ?? startAt,
    ...(description ? { body: description } : {}),
    ...(location ? { location } : {}),
  }).toString()}`

  return (
    <div ref={containerRef} className="relative w-full">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex h-9 w-full items-center justify-center gap-1.5 rounded-lg border border-input bg-white px-3 text-sm font-medium transition-colors hover:bg-sand"
      >
        Add to calendar
      </button>
      {open && (
        <div className="absolute top-full left-0 z-50 mt-2 flex w-full flex-col gap-1 rounded-xl border border-rule bg-white p-2 shadow-[0_8px_24px_rgba(0,0,0,0.1)]">
          <a
            href={googleUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
            className="rounded-lg px-3 py-2 text-sm hover:bg-sand"
          >
            Google Calendar
          </a>
          <a
            href={outlookUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
            className="rounded-lg px-3 py-2 text-sm hover:bg-sand"
          >
            Outlook.com (web)
          </a>
          <a
            href={`/api/events/${slug}/ics`}
            onClick={() => setOpen(false)}
            className="rounded-lg px-3 py-2 text-sm hover:bg-sand"
          >
            Apple / Outlook desktop (.ics download)
          </a>
        </div>
      )}
    </div>
  )
}
