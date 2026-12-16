"use client"

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox"
import { Field, FieldLabel } from "@/components/ui/field"

const cities = [
  { label: "Berlin", value: "berlin" },
  { label: "Lisbon", value: "lisbon" },
  { label: "London", value: "london" },
  { label: "Madrid", value: "madrid" },
  { label: "Paris", value: "paris" },
]

/** autoHighlight lights the first match as you type, so Enter picks it at once. */
export default function ComboboxAutoHighlight() {
  return (
    <Field className="w-full max-w-xs">
      <FieldLabel>City</FieldLabel>
      <Combobox items={cities} autoHighlight>
        <ComboboxInput placeholder="Type a city" />
        <ComboboxContent>
          <ComboboxEmpty>No city found.</ComboboxEmpty>
          <ComboboxList>
            {(item: (typeof cities)[number]) => (
              <ComboboxItem key={item.value} value={item}>
                {item.label}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </Field>
  )
}
