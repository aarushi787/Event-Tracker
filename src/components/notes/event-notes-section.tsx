import { io } from "next/cache"
import { auth } from "@/auth"
import { getEventNotesData } from "@/lib/notes"
import { NoteEditor } from "@/components/notes/note-editor"
import { ContactsPanel } from "@/components/notes/contacts-panel"
import { ActionItemsPanel } from "@/components/notes/action-items-panel"
import { Separator } from "@/components/ui/separator"

interface EventNotesSectionProps {
  eventId: string
  slug: string
}

export async function EventNotesSection({ eventId, slug }: EventNotesSectionProps) {
  await io()
  const session = await auth()

  if (!session?.user) {
    return null
  }

  const { notes, contacts, actionItems } = await getEventNotesData(session.user.id, eventId)
  const noteBySection = Object.fromEntries(notes.map((note) => [note.section, note]))

  return (
    <div className="space-y-8">
      <Separator />
      <h2 className="text-lg font-semibold">Your notes</h2>

      <NoteEditor
        eventId={eventId}
        slug={slug}
        section="before"
        label="Before the event"
        existingNote={noteBySection.before ?? null}
      />
      <NoteEditor
        eventId={eventId}
        slug={slug}
        section="after"
        label="After the event"
        existingNote={noteBySection.after ?? null}
      />
      <NoteEditor
        eventId={eventId}
        slug={slug}
        section="people"
        label="People I met"
        existingNote={noteBySection.people ?? null}
      />

      <div>
        <h3 className="text-sm font-semibold">Contacts</h3>
        <div className="mt-2">
          <ContactsPanel eventId={eventId} slug={slug} contacts={contacts} />
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold">Action items</h3>
        <div className="mt-2">
          <ActionItemsPanel eventId={eventId} slug={slug} actionItems={actionItems} />
        </div>
      </div>
    </div>
  )
}
