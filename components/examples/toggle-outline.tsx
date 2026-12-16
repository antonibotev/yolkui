import { Bold, Pin } from "lucide-react"
import { Toggle } from "@/components/ui/toggle"

/** variant="outline" keeps its border; on fills a step lighter than the default toggle. */
export default function ToggleOutline() {
  return (
    <div className="flex items-center gap-3">
      <Toggle variant="outline" aria-label="Bold" defaultPressed>
        <Bold />
      </Toggle>
      <Toggle variant="outline">
        <Pin />
        Pin to top
      </Toggle>
    </div>
  )
}
