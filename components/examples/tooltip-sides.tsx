import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

const sides = [
  { side: "top", label: "Top" },
  { side: "bottom", label: "Bottom" },
  { side: "inline-start", label: "Start" },
  { side: "inline-end", label: "End" },
] as const

/**
 * side places the tooltip; it flips on its own when there is no room. inline-start
 * and inline-end follow Base UI's DirectionProvider, so they mirror in a right-to-left app.
 */
export default function TooltipSides() {
  return (
    <div className="flex flex-wrap gap-2">
      {sides.map(({ side, label }) => (
        <Tooltip key={side}>
          <TooltipTrigger render={<Button variant="outline" />}>{label}</TooltipTrigger>
          <TooltipContent side={side}>Shown at the {label.toLowerCase()}</TooltipContent>
        </Tooltip>
      ))}
    </div>
  )
}
