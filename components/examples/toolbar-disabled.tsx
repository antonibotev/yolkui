import { Bold, Italic, Sparkles } from "lucide-react"
import { Toolbar, ToolbarButton, ToolbarSeparator, ToolbarToggle } from "@/components/ui/toolbar"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

/**
 * A disabled item stays in the arrow-key order and keeps pointer events
 * (aria-disabled), so a tooltip can say why, on hover and on keyboard focus.
 */
export default function ToolbarDisabled() {
  return (
    <Toolbar aria-label="Editing">
      <ToolbarToggle aria-label="Bold">
        <Bold />
      </ToolbarToggle>
      <ToolbarToggle aria-label="Italic">
        <Italic />
      </ToolbarToggle>
      <ToolbarSeparator />
      <Tooltip>
        <TooltipTrigger
          render={
            <ToolbarButton disabled>
              <Sparkles />
              Rewrite
            </ToolbarButton>
          }
        />
        <TooltipContent>Select some text first</TooltipContent>
      </Tooltip>
    </Toolbar>
  )
}
