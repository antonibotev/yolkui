import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

/**
 * A disabled button keeps focus and pointer events (aria-disabled), so its tooltip
 * can say why it is disabled, on hover and on keyboard focus alike.
 */
export default function TooltipDisabled() {
  return (
    <Tooltip>
      <TooltipTrigger render={<Button disabled />}>Publish</TooltipTrigger>
      <TooltipContent>Only owners can publish this project</TooltipContent>
    </Tooltip>
  )
}
