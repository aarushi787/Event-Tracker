"use client"

import { useActionState } from "react"
import {
  createActionItemAction,
  toggleActionItemAction,
  deleteActionItemAction,
} from "@/lib/actions/action-items"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import type { ActionItem } from "@/generated/prisma/client"

interface ActionItemsPanelProps {
  eventId: string | null
  slug: string | null
  actionItems: ActionItem[]
}

export function ActionItemsPanel({ eventId, slug, actionItems }: ActionItemsPanelProps) {
  const boundAction = createActionItemAction.bind(null, slug)
  const [state, formAction, isPending] = useActionState(boundAction, {})

  return (
    <div className="space-y-3">
      <ul className="space-y-2">
        {actionItems.map((item) => (
          <li
            key={item.id}
            className="flex items-center justify-between gap-2 rounded-lg border border-rule bg-white/70 p-3 text-[13px] backdrop-blur-sm transition-colors hover:bg-white/90"
          >
            <label className="flex items-center gap-2.5">
              <Checkbox
                checked={item.done}
                onCheckedChange={() => void toggleActionItemAction(item.id, slug)}
              />
              <span className={item.done ? "text-stone line-through" : "text-ink"}>
                {item.text}
              </span>
            </label>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="rounded-full text-stone hover:text-terracotta"
              onClick={() => void deleteActionItemAction(item.id, slug)}
            >
              Remove
            </Button>
          </li>
        ))}
        {actionItems.length === 0 && (
          <p className="font-mono text-[11px] uppercase tracking-widest text-stone">No action items yet.</p>
        )}
      </ul>

      <form action={formAction} className="flex flex-wrap items-center gap-2">
        {eventId && <input type="hidden" name="eventId" value={eventId} />}
        <Input name="text" placeholder="New action item" required className="flex-1" />
        <Input name="dueDate" type="date" className="w-fit" />
        {state.error && <p className="w-full text-[13px] text-terracotta">{state.error}</p>}
        <Button type="submit" size="sm" disabled={isPending} className="rounded-full">
          {isPending ? "Adding…" : "Add"}
        </Button>
      </form>
    </div>
  )
}
