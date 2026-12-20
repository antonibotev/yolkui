import { Badge } from "@/components/ui/badge"
import { Listbox, ListboxItem, ListboxItemIndicator } from "@/components/ui/listbox"

/** A disabled option cannot be chosen. The arrow keys still stop on it, so a screen reader finds it, and the badge says why. */
export default function ListboxDisabled() {
  return (
    <Listbox aria-label="Region" defaultValue="us-east" className="max-w-xs">
      <ListboxItem value="us-east">
        US East
        <ListboxItemIndicator />
      </ListboxItem>
      <ListboxItem value="eu-west">
        EU West
        <ListboxItemIndicator />
      </ListboxItem>
      <ListboxItem value="ap-south" disabled>
        Asia Pacific
        <Badge variant="outline" className="ms-auto">
          Coming soon
        </Badge>
      </ListboxItem>
    </Listbox>
  )
}
