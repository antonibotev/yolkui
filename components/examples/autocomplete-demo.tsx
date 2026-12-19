"use client"

import { Autocomplete, AutocompleteContent, AutocompleteEmpty, AutocompleteInput, AutocompleteItem, AutocompleteList } from "@/components/ui/autocomplete"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"

const cities = ["Amsterdam", "Berlin", "Chicago", "Lisbon", "London", "Los Angeles", "Madrid", "New York", "Paris", "Tokyo", "Toronto"]

/** Type a few letters: the list narrows, and a pick writes the city into the field. Any other text stays as typed. */
export default function AutocompleteDemo() {
  return (
    <Field className="w-full max-w-xs">
      <FieldLabel>City</FieldLabel>
      <Autocomplete items={cities}>
        <AutocompleteInput placeholder="Start typing…" />
        <AutocompleteContent>
          <AutocompleteEmpty>No city matches. Keep what you typed.</AutocompleteEmpty>
          <AutocompleteList>
            {(city: string) => (
              <AutocompleteItem key={city} value={city}>
                {city}
              </AutocompleteItem>
            )}
          </AutocompleteList>
        </AutocompleteContent>
      </Autocomplete>
      <FieldDescription>Where the order ships to.</FieldDescription>
    </Field>
  )
}
