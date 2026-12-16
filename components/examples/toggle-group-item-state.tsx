import { Bookmark, Pin, Star } from "lucide-react"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

/**
 * fill on the group fills each item's icon while it is on, for the state of an item
 * (saved, starred, pinned). With variant="ghost" the icon alone says it.
 */
export default function ToggleGroupItemState() {
  return (
    <ToggleGroup variant="ghost" fill multiple aria-label="Message" defaultValue={["star"]}>
      <ToggleGroupItem value="bookmark" aria-label="Bookmark">
        <Bookmark />
      </ToggleGroupItem>
      <ToggleGroupItem value="star" aria-label="Star">
        <Star />
      </ToggleGroupItem>
      <ToggleGroupItem value="pin" aria-label="Pin">
        <Pin />
      </ToggleGroupItem>
    </ToggleGroup>
  )
}
