import { ChevronDown } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"

/** Under dir="rtl" the button starts at the right and its chevron sits on its left. The text is Arabic (lang="ar"), as in a real RTL app. */
export default function CollapsibleRtl() {
  return (
    <Collapsible dir="rtl" lang="ar" className="flex w-full max-w-sm flex-col items-start gap-2">
      {/* "Shipping details" */}
      <CollapsibleTrigger render={<Button variant="ghost" size="sm" className="-ms-3.5" />}>
        تفاصيل الشحن
        <ChevronDown className="transition-transform duration-150 ease-out in-aria-expanded:rotate-180 motion-reduce:transition-none" />
      </CollapsibleTrigger>
      <CollapsibleContent>
        {/* "Orders leave the warehouse within two working days." */}
        <p className="font-sans text-body-sm text-muted-foreground">تغادر الطلبات المستودع خلال يومي عمل.</p>
      </CollapsibleContent>
    </Collapsible>
  )
}
