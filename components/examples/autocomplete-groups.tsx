"use client"

import {
  Autocomplete,
  AutocompleteCollection,
  AutocompleteContent,
  AutocompleteEmpty,
  AutocompleteGroup,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteLabel,
  AutocompleteList,
  AutocompleteSeparator,
} from "@/components/ui/autocomplete"

const pages = [
  { value: "Forms", items: ["Checkbox", "Input", "Radio Group", "Select", "Switch"] },
  { value: "Over the page", items: ["Dialog", "Drawer", "Popover", "Tooltip"] },
  { value: "Moving around", items: ["Breadcrumb", "Pagination", "Tabs"] },
]

/** Groups keep a heading above their suggestions, and a group with no match leaves with its heading. */
export default function AutocompleteGroups() {
  return (
    <Autocomplete items={pages}>
      <AutocompleteInput aria-label="Component" placeholder="Find a component" className="w-full max-w-xs" />
      <AutocompleteContent>
        <AutocompleteEmpty>No component matches.</AutocompleteEmpty>
        <AutocompleteList>
          {(group: (typeof pages)[number], index: number) => (
            <AutocompleteGroup key={group.value} items={group.items}>
              {index > 0 && <AutocompleteSeparator />}
              <AutocompleteLabel>{group.value}</AutocompleteLabel>
              <AutocompleteCollection>
                {(page: string) => (
                  <AutocompleteItem key={page} value={page}>
                    {page}
                  </AutocompleteItem>
                )}
              </AutocompleteCollection>
            </AutocompleteGroup>
          )}
        </AutocompleteList>
      </AutocompleteContent>
    </Autocomplete>
  )
}
