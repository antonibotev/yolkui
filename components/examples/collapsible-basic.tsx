import { ChevronDown } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"

/** A text button with a chevron that turns up while the content shows. */
export default function CollapsibleBasic() {
  return (
    <Collapsible className="flex w-full max-w-sm flex-col items-start gap-2">
      <CollapsibleTrigger render={<Button variant="ghost" size="sm" className="-ms-3.5" />}>
        Shipping details
        <ChevronDown className="transition-transform duration-150 ease-out in-aria-expanded:rotate-180 motion-reduce:transition-none" />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <p className="font-sans text-body-sm text-muted-foreground">
          Orders leave the warehouse within two working days. Delivery takes three to five days more, and a tracking link arrives by email.
        </p>
      </CollapsibleContent>
    </Collapsible>
  )
}
