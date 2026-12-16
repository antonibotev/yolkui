import { AlignJustify, AlignLeft, AlignRight } from "lucide-react"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

/**
 * A disabled item stays in reach of Tab and the arrow keys and keeps pointer events,
 * so a tooltip can say why. disabled on the group does the same for every item.
 */
export default function ToggleGroupDisabled() {
  return (
    <ToggleGroup aria-label="Paragraph alignment" defaultValue={["left"]}>
      <ToggleGroupItem value="left" aria-label="Align left">
        <AlignLeft />
      </ToggleGroupItem>
      <ToggleGroupItem value="right" aria-label="Align right">
        <AlignRight />
      </ToggleGroupItem>
      <Tooltip>
        <TooltipTrigger
          render={
            <ToggleGroupItem value="justify" aria-label="Justify" disabled>
              <AlignJustify />
            </ToggleGroupItem>
          }
        />
        <TooltipContent>Justify needs a column wider than 40 characters</TooltipContent>
      </Tooltip>
    </ToggleGroup>
  )
}
