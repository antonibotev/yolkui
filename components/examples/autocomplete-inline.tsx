"use client"

import { Autocomplete, AutocompleteContent, AutocompleteEmpty, AutocompleteInput, AutocompleteItem, AutocompleteList } from "@/components/ui/autocomplete"

const tags = ["accessibility", "animation", "components", "design tokens", "forms", "keyboard", "layout", "testing", "theming", "typography"]

/** mode="both" writes the highlighted suggestion into the field as the arrows move, and still shows the list. */
export default function AutocompleteInline() {
  return (
    <Autocomplete items={tags} mode="both">
      <AutocompleteInput aria-label="Tag" placeholder="Add a tag" className="w-full max-w-xs" />
      <AutocompleteContent>
        <AutocompleteEmpty>A new tag: press Enter to add it.</AutocompleteEmpty>
        <AutocompleteList>
          {(tag: string) => (
            <AutocompleteItem key={tag} value={tag}>
              {tag}
            </AutocompleteItem>
          )}
        </AutocompleteList>
      </AutocompleteContent>
    </Autocomplete>
  )
}
