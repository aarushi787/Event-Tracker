"use client"

import { useActionState } from "react"
import { createContactAction, deleteContactAction } from "@/lib/actions/contacts"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { Contact } from "@/generated/prisma/client"

interface ContactsPanelProps {
  eventId: string
  slug: string
  contacts: Contact[]
}

export function ContactsPanel({ eventId, slug, contacts }: ContactsPanelProps) {
  const boundAction = createContactAction.bind(null, slug)
  const [state, formAction, isPending] = useActionState(boundAction, {})

  return (
    <div className="space-y-4">
      <ul className="space-y-2">
        {contacts.map((contact) => (
          <li key={contact.id} className="flex items-start justify-between gap-2 rounded-md border p-2 text-sm">
            <div>
              <p className="font-medium">{contact.name}</p>
              {(contact.role || contact.company) && (
                <p className="text-muted-foreground">
                  {[contact.role, contact.company].filter(Boolean).join(" at ")}
                </p>
              )}
              {contact.linkedinUrl && (
                <a
                  href={contact.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary underline underline-offset-4"
                >
                  LinkedIn
                </a>
              )}
              {contact.followUpNote && (
                <p className="mt-1 text-muted-foreground">{contact.followUpNote}</p>
              )}
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => void deleteContactAction(contact.id, slug)}
            >
              Remove
            </Button>
          </li>
        ))}
        {contacts.length === 0 && (
          <p className="text-sm text-muted-foreground">No contacts added yet.</p>
        )}
      </ul>

      <form action={formAction} className="grid grid-cols-2 gap-2">
        <input type="hidden" name="eventId" value={eventId} />
        <Input name="name" placeholder="Name" required className="col-span-2" />
        <Input name="role" placeholder="Role" />
        <Input name="company" placeholder="Company" />
        <Input name="linkedinUrl" placeholder="LinkedIn URL" className="col-span-2" />
        <Input name="followUpNote" placeholder="Follow-up note" className="col-span-2" />
        {state.error && <p className="col-span-2 text-sm text-destructive">{state.error}</p>}
        <Button type="submit" size="sm" disabled={isPending} className="col-span-2 w-fit">
          {isPending ? "Adding…" : "Add contact"}
        </Button>
      </form>
    </div>
  )
}
