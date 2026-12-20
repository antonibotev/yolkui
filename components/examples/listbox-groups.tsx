import { Listbox, ListboxGroup, ListboxGroupLabel, ListboxItem, ListboxItemIndicator, ListboxSeparator } from "@/components/ui/listbox"

/** Options in named groups with a line between them. The arrow keys move through every option as one list. */
export default function ListboxGroups() {
  return (
    <Listbox aria-label="Time zone" defaultValue="London" className="max-w-xs">
      <ListboxGroup>
        <ListboxGroupLabel>Europe</ListboxGroupLabel>
        <ListboxItem value="London">
          London
          <ListboxItemIndicator />
        </ListboxItem>
        <ListboxItem value="Berlin">
          Berlin
          <ListboxItemIndicator />
        </ListboxItem>
      </ListboxGroup>
      <ListboxSeparator />
      <ListboxGroup>
        <ListboxGroupLabel>Americas</ListboxGroupLabel>
        <ListboxItem value="New York">
          New York
          <ListboxItemIndicator />
        </ListboxItem>
        <ListboxItem value="Chicago">
          Chicago
          <ListboxItemIndicator />
        </ListboxItem>
      </ListboxGroup>
    </Listbox>
  )
}
