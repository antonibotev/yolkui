"use client"

import { Search } from "lucide-react"

import { Autocomplete, AutocompleteContent, AutocompleteEmpty, AutocompleteInput, AutocompleteItem, AutocompleteList } from "@/components/ui/autocomplete"
import { InputGroupAddon } from "@/components/ui/input-group"

const recent = ["button loading state", "dark theme tokens", "date range picker", "focus outline", "install with the CLI"]

/** A search box: an icon at the start, a pill shape, and the list on the first click with openOnInputClick. */
export default function AutocompleteIcon() {
  return (
    <Autocomplete items={recent} openOnInputClick>
      <AutocompleteInput type="search" aria-label="Search the docs" placeholder="Search the docs" shape="pill" className="w-full max-w-xs">
        <InputGroupAddon>
          <Search />
        </InputGroupAddon>
      </AutocompleteInput>
      <AutocompleteContent>
        <AutocompleteEmpty>Press Enter to search for it.</AutocompleteEmpty>
        <AutocompleteList>
          {(query: string) => (
            <AutocompleteItem key={query} value={query}>
              {query}
            </AutocompleteItem>
          )}
        </AutocompleteList>
      </AutocompleteContent>
    </Autocomplete>
  )
}
