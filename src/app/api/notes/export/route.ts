import { auth } from "@/auth"
import { searchUserNotes, getAllUserActionItems } from "@/lib/notes"
import { formatEventDateRange } from "@/lib/format-date"

const SECTION_LABELS: Record<string, string> = {
  before: "Before the event",
  after: "After the event",
  people: "People I met",
}

export async function GET(): Promise<Response> {
  const session = await auth()

  if (!session?.user) {
    return new Response("Unauthorized", { status: 401 })
  }

  const [notes, actionItems] = await Promise.all([
    searchUserNotes(session.user.id, ""),
    getAllUserActionItems(session.user.id),
  ])

  const notesByEvent = new Map<string, typeof notes>()
  for (const note of notes) {
    const existing = notesByEvent.get(note.event.id) ?? []
    existing.push(note)
    notesByEvent.set(note.event.id, existing)
  }

  const lines: string[] = ["# My Pune AI Events Notes", ""]

  for (const eventNotes of notesByEvent.values()) {
    const { event } = eventNotes[0]
    lines.push(`## ${event.title}`, "")

    for (const note of eventNotes) {
      lines.push(`### ${SECTION_LABELS[note.section] ?? note.section}`, "")
      lines.push(note.contentText || "_No content._", "")
      if (note.tags.length > 0) {
        lines.push(`Tags: ${note.tags.join(", ")}`, "")
      }
    }
  }

  lines.push("## Action items", "")
  for (const item of actionItems) {
    const checkbox = item.done ? "[x]" : "[ ]"
    const due = item.dueDate ? ` (due ${formatEventDateRange(item.dueDate, null)})` : ""
    const eventRef = item.event ? ` — ${item.event.title}` : ""
    lines.push(`- ${checkbox} ${item.text}${due}${eventRef}`)
  }

  const markdown = lines.join("\n")

  return new Response(markdown, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Content-Disposition": 'attachment; filename="pune-ai-events-notes.md"',
    },
  })
}
