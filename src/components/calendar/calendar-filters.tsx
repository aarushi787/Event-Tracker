"use client"

import { categoryLabels, modeLabels } from "@/lib/event-meta"
import type { EventCategory, EventMode } from "@/generated/prisma/enums"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"

const ALL_CATEGORIES = Object.keys(categoryLabels) as EventCategory[]
const ALL_MODES = Object.keys(modeLabels) as EventMode[]

interface CalendarFiltersProps {
  search: string
  onSearchChange: (value: string) => void
  selectedCategories: Set<EventCategory>
  onToggleCategory: (category: EventCategory) => void
  selectedModes: Set<EventMode>
  onToggleMode: (mode: EventMode) => void
  myEventsOnly: boolean
  onMyEventsOnlyChange: (value: boolean) => void
  isLoggedIn: boolean
}

export function CalendarFilters({
  search,
  onSearchChange,
  selectedCategories,
  onToggleCategory,
  selectedModes,
  onToggleMode,
  myEventsOnly,
  onMyEventsOnlyChange,
  isLoggedIn,
}: CalendarFiltersProps) {
  return (
    <div className="space-y-5 rounded-xl border border-rule bg-cream p-5">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-xl text-ink">Refine</h2>
      </div>

      <div>
        <Label htmlFor="calendar-search" className="font-mono text-[11px] uppercase tracking-widest text-stone">
          Search
        </Label>
        <Input
          id="calendar-search"
          placeholder="Search meetups, venues…"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className="mt-1.5 border-rule bg-paper"
        />
      </div>

      {isLoggedIn && (
        <div className="flex items-center justify-between">
          <Label htmlFor="my-events-only" className="text-sm text-ink">
            My events only
          </Label>
          <Switch
            id="my-events-only"
            checked={myEventsOnly}
            onCheckedChange={onMyEventsOnlyChange}
          />
        </div>
      )}

      <div>
        <p className="font-mono text-[11px] uppercase tracking-widest text-stone">Category</p>
        <div className="mt-2 space-y-2">
          {ALL_CATEGORIES.map((category) => (
            <label key={category} className="flex items-center gap-2 text-sm text-ink">
              <Checkbox
                checked={selectedCategories.has(category)}
                onCheckedChange={() => onToggleCategory(category)}
              />
              {categoryLabels[category]}
            </label>
          ))}
        </div>
      </div>

      <div>
        <p className="font-mono text-[11px] uppercase tracking-widest text-stone">Mode</p>
        <div className="mt-2 space-y-2">
          {ALL_MODES.map((mode) => (
            <label key={mode} className="flex items-center gap-2 text-sm text-ink">
              <Checkbox
                checked={selectedModes.has(mode)}
                onCheckedChange={() => onToggleMode(mode)}
              />
              {modeLabels[mode]}
            </label>
          ))}
        </div>
      </div>
    </div>
  )
}
