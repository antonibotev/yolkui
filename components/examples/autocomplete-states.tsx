"use client"

import { Autocomplete, AutocompleteContent, AutocompleteEmpty, AutocompleteInput, AutocompleteItem, AutocompleteList } from "@/components/ui/autocomplete"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"

const cities = ["Amsterdam", "Berlin", "Lisbon", "London", "Paris"]

function Cities() {
  return (
    <AutocompleteContent>
      <AutocompleteEmpty>No city matches.</AutocompleteEmpty>
      <AutocompleteList>
        {(city: string) => (
          <AutocompleteItem key={city} value={city}>
            {city}
          </AutocompleteItem>
        )}
      </AutocompleteList>
    </AutocompleteContent>
  )
}

/** Disabled takes no text and says why under the field; read-only keeps its text and opens no list; invalid pairs the red ring with a message. */
export default function AutocompleteStates() {
  return (
    <div className="flex flex-wrap items-start gap-6">
      <Field disabled className="w-56">
        <FieldLabel>City</FieldLabel>
        <Autocomplete items={cities} disabled>
          <AutocompleteInput placeholder="Start typing…" />
          <Cities />
        </Autocomplete>
        <FieldDescription>Pick a country first.</FieldDescription>
      </Field>
      <Field className="w-56">
        <FieldLabel>City</FieldLabel>
        <Autocomplete items={cities} defaultValue="Lisbon" readOnly>
          <AutocompleteInput />
          <Cities />
        </Autocomplete>
        <FieldDescription>Set by your billing address.</FieldDescription>
      </Field>
      <Field invalid className="w-56">
        <FieldLabel>City</FieldLabel>
        <Autocomplete items={cities} defaultValue="Atlantis">
          <AutocompleteInput />
          <Cities />
        </Autocomplete>
        <FieldError match>We do not ship to this city.</FieldError>
      </Field>
    </div>
  )
}
