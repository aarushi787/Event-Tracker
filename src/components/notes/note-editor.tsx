"use client"

import { useActionState, useRef } from "react"
import { useEditor, EditorContent } from "@tiptap/react"
import type { JSONContent } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import { saveNoteAction } from "@/lib/actions/notes"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { Note } from "@/generated/prisma/client"
import type { NoteSection } from "@/generated/prisma/enums"

interface NoteEditorProps {
  eventId: string
  slug: string
  section: NoteSection
  label: string
  existingNote: Note | null
}

export function NoteEditor({ eventId, slug, section, label, existingNote }: NoteEditorProps) {
  const contentJsonRef = useRef<HTMLInputElement>(null)
  const contentTextRef = useRef<HTMLInputElement>(null)
  const boundAction = saveNoteAction.bind(null, slug)
  const [state, formAction, isPending] = useActionState(boundAction, {})

  const editor = useEditor({
    extensions: [StarterKit],
    content: (existingNote?.contentJson as JSONContent | undefined) ?? "",
    immediatelyRender: false,
    onUpdate: ({ editor: editorInstance }) => {
      if (contentJsonRef.current) {
        contentJsonRef.current.value = JSON.stringify(editorInstance.getJSON())
      }
      if (contentTextRef.current) {
        contentTextRef.current.value = editorInstance.getText()
      }
    },
  })

  return (
    <form action={formAction} className="space-y-2">
      <input type="hidden" name="eventId" value={eventId} />
      <input type="hidden" name="section" value={section} />
      <input
        ref={contentJsonRef}
        type="hidden"
        name="contentJson"
        defaultValue={JSON.stringify(existingNote?.contentJson ?? {})}
      />
      <input
        ref={contentTextRef}
        type="hidden"
        name="contentText"
        defaultValue={existingNote?.contentText ?? ""}
      />

      <Label>{label}</Label>
      <div className="rounded-md border border-input p-3 text-sm [&_.ProseMirror]:min-h-24 [&_.ProseMirror]:outline-none">
        <EditorContent editor={editor} />
      </div>

      <Input
        name="tags"
        placeholder="Tags (comma separated)"
        defaultValue={existingNote?.tags.join(", ") ?? ""}
      />

      {state.error && <p className="text-sm text-destructive">{state.error}</p>}

      <Button type="submit" size="sm" disabled={isPending}>
        {isPending ? "Saving…" : "Save"}
      </Button>
    </form>
  )
}
