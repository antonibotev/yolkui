import { Lock } from "lucide-react"
import { Toggle } from "@/components/ui/toggle"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

/**
 * A disabled toggle keeps focus and pointer events (aria-disabled), so a tooltip
 * can say why, on hover and on keyboard focus.
 */
export default function ToggleDisabled() {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Toggle disabled>
            <Lock />
            Lock layer
          </Toggle>
        }
      />
      <TooltipContent>Only the owner can lock layers</TooltipContent>
    </Tooltip>
  )
}
