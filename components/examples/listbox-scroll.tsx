import { Listbox, ListboxItem, ListboxItemIndicator } from "@/components/ui/listbox"

const countries = ["Australia", "Brazil", "Canada", "France", "Germany", "India", "Italy", "Japan", "Mexico", "Spain", "United Kingdom", "United States"]

/** A long list in a box with a height: it scrolls, and the arrow keys bring the focused option into view. Type a letter to jump to a country. */
export default function ListboxScroll() {
  return (
    <Listbox aria-label="Country" defaultValue="Canada" className="max-h-48 max-w-xs">
      {countries.map((country) => (
        <ListboxItem key={country} value={country}>
          {country}
          <ListboxItemIndicator />
        </ListboxItem>
      ))}
    </Listbox>
  )
}
