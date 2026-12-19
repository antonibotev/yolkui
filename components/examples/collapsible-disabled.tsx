import { ChevronDown } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

/**
 * A disabled collapsible does not open, but its button keeps focus
 * (aria-disabled), so Tab still reaches it and a Tooltip around it says why.
 */
export default function CollapsibleDisabled() {
  return (
    <Collapsible disabled className="flex w-full max-w-sm flex-col items-start gap-2">
      <Tooltip>
        <TooltipTrigger render={<CollapsibleTrigger render={<Button variant="ghost" size="sm" className="-ms-3.5" />} />}>
          Audit log
          <ChevronDown />
        </TooltipTrigger>
        <TooltipContent>Available on the Business plan</TooltipContent>
      </Tooltip>
      <CollapsibleContent>
        <p className="font-sans text-body-sm text-muted-foreground">Every change to this project, with who made it and when.</p>
      </CollapsibleContent>
    </Collapsible>
  )
}
