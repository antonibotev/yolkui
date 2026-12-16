import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

/**
 * A disabled item fades to 60% and cannot be picked, but stays focusable: arrow keys
 * land on it without selecting it, so a tooltip can say why, on hover and on focus.
 * Phones never see a tooltip, so keep the reason short and not essential.
 */
export default function SegmentedControlDisabled() {
  return (
    <SegmentedControl defaultValue="standard" aria-label="Delivery">
      <SegmentedControlItem value="standard">Standard</SegmentedControlItem>
      <SegmentedControlItem value="express">Express</SegmentedControlItem>
      <Tooltip>
        <TooltipTrigger render={<SegmentedControlItem value="same-day" disabled />}>Same day</TooltipTrigger>
        <TooltipContent>Only for orders placed before 14:00</TooltipContent>
      </Tooltip>
    </SegmentedControl>
  )
}
