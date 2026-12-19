import * as React from "react"

import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"

// "Design", "Engineering", "Research", "Marketing", "Sales", "Support", "Finance", "Legal", "Operations", "Product"
const teams = ["التصميم", "الهندسة", "البحث", "التسويق", "المبيعات", "الدعم", "المالية", "الشؤون القانونية", "العمليات", "المنتج"]

/** Under dir="rtl" the scrollbar moves to the left edge on its own. The text is Arabic (lang="ar"), as in a real RTL app. */
export default function ScrollAreaRtl() {
  return (
    // aria-label: "Teams"
    <ScrollArea dir="rtl" lang="ar" aria-label="الفرق" className="h-48 w-48 rounded-lg border">
      <div className="p-4 font-sans">
        {teams.map((team, index) => (
          <React.Fragment key={team}>
            {index > 0 && <Separator aria-hidden="true" className="my-2" />}
            <div className="text-body-sm text-foreground">{team}</div>
          </React.Fragment>
        ))}
      </div>
    </ScrollArea>
  )
}
