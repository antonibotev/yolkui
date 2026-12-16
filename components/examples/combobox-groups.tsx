"use client"

import {
  Combobox,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  ComboboxSeparator,
} from "@/components/ui/combobox"

const timezones = [
  {
    value: "Europe",
    items: [
      { label: "London (GMT)", value: "europe/london" },
      { label: "Berlin (CET)", value: "europe/berlin" },
      { label: "Paris (CET)", value: "europe/paris" },
    ],
  },
  {
    value: "Americas",
    items: [
      { label: "New York (EST)", value: "america/new_york" },
      { label: "Chicago (CST)", value: "america/chicago" },
      { label: "Los Angeles (PST)", value: "america/los_angeles" },
    ],
  },
  {
    value: "Asia",
    items: [
      { label: "Tokyo (JST)", value: "asia/tokyo" },
      { label: "Singapore (SGT)", value: "asia/singapore" },
    ],
  },
]

type Zone = { label: string; value: string }

/** Groups pass through ComboboxCollection, so filtering keeps each label above its items. */
export default function ComboboxGroups() {
  return (
    <Combobox items={timezones}>
      <ComboboxInput placeholder="Select a time zone" aria-label="Time zone" className="w-full max-w-xs" />
      <ComboboxContent>
        <ComboboxEmpty>No time zone found.</ComboboxEmpty>
        <ComboboxList>
          {(group: (typeof timezones)[number], index: number) => (
            <ComboboxGroup key={group.value} items={group.items}>
              {index > 0 && <ComboboxSeparator />}
              <ComboboxLabel>{group.value}</ComboboxLabel>
              <ComboboxCollection>
                {(item: Zone) => (
                  <ComboboxItem key={item.value} value={item}>
                    {item.label}
                  </ComboboxItem>
                )}
              </ComboboxCollection>
            </ComboboxGroup>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}
