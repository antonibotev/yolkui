import { Bold, Italic } from "lucide-react"

import { Button } from "@/components/ui/button"
import { ButtonGroup } from "@/components/ui/button-group"
import { Kbd, KbdGroup } from "@/components/ui/kbd"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

/** A tooltip that names the button and shows its keys; on the tooltip's dark fill the caps turn light. */
export default function KbdTooltip() {
  return (
    <TooltipProvider>
      <ButtonGroup aria-label="Text style">
        <Tooltip>
          <TooltipTrigger render={<Button variant="outline" size="icon" aria-label="Bold" />}>
            <Bold />
          </TooltipTrigger>
          <TooltipContent>
            <span className="flex items-center gap-2">
              Bold
              <KbdGroup>
                <Kbd>Ctrl</Kbd>
                <Kbd>B</Kbd>
              </KbdGroup>
            </span>
          </TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger render={<Button variant="outline" size="icon" aria-label="Italic" />}>
            <Italic />
          </TooltipTrigger>
          <TooltipContent>
            <span className="flex items-center gap-2">
              Italic
              <KbdGroup>
                <Kbd>Ctrl</Kbd>
                <Kbd>I</Kbd>
              </KbdGroup>
            </span>
          </TooltipContent>
        </Tooltip>
      </ButtonGroup>
    </TooltipProvider>
  )
}
