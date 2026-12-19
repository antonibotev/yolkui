import { ChevronDown } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"

/**
 * hiddenUntilFound keeps the closed content in the page as hidden="until-found":
 * the browser's find (Ctrl+F or Cmd+F) searches it and opens it on a match, and
 * search engines index it. Try "carbon".
 */
export default function CollapsibleFind() {
  return (
    <Collapsible className="flex w-full max-w-sm flex-col items-start gap-2">
      <CollapsibleTrigger render={<Button variant="ghost" size="sm" className="-ms-3.5" />}>
        How we ship
        <ChevronDown className="transition-transform duration-150 ease-out in-aria-expanded:rotate-180 motion-reduce:transition-none" />
      </CollapsibleTrigger>
      <CollapsibleContent hiddenUntilFound>
        <p className="font-sans text-body-sm text-muted-foreground">Every parcel travels by rail where it can, and we offset the carbon of the rest.</p>
      </CollapsibleContent>
    </Collapsible>
  )
}
