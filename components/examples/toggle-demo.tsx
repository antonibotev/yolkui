import { Bold, Pin } from "lucide-react"
import { Toggle } from "@/components/ui/toggle"

/** An icon alone makes a square toggle and needs an aria-label. The name stays the same in both states. */
export default function ToggleDemo() {
  return (
    <div className="flex items-center gap-3">
      <Toggle aria-label="Bold" defaultPressed>
        <Bold />
      </Toggle>
      <Toggle>
        <Pin />
        Pin to top
      </Toggle>
    </div>
  )
}
