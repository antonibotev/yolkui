"use client"

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"

const countries = [
  { label: "Germany", value: "de" },
  { label: "Japan", value: "jp" },
  { label: "Switzerland", value: "ch" },
  { label: "United Kingdom", value: "gb" },
  { label: "United States", value: "us" },
]

/** Red is never alone: the FieldError says what is wrong. */
export default function ComboboxInvalid() {
  return (
    <Field invalid className="w-full max-w-xs">
      <FieldLabel>Country</FieldLabel>
      <Combobox items={countries} required>
        <ComboboxInput placeholder="Select a country" aria-invalid />
        <ComboboxContent>
          <ComboboxEmpty>No country found.</ComboboxEmpty>
          <ComboboxList>
            {(item: (typeof countries)[number]) => (
              <ComboboxItem key={item.value} value={item}>
                {item.label}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
      <FieldError>Choose the country you ship from.</FieldError>
    </Field>
  )
}
