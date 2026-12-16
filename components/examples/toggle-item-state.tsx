import { Bookmark, Pin, Star } from "lucide-react"
import { Toggle } from "@/components/ui/toggle"

/**
 * fill fills the icon while on, for the state of an item (saved, starred, pinned):
 * the shape carries the state. It combines with every variant; ghost drops the
 * background, so the icon alone says it. Use icons that have a filled form.
 */
export default function ToggleItemState() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Toggle variant="ghost" fill aria-label="Bookmark" defaultPressed>
        <Bookmark />
      </Toggle>
      <Toggle fill defaultPressed>
        <Star />
        Star
      </Toggle>
      <Toggle variant="outline" fill defaultPressed>
        <Pin />
        Pin
      </Toggle>
    </div>
  )
}
