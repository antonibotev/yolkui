"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"

const tags = ["Design", "Engineering", "Research"]
const more = ["Marketing", "Sales", "Support", "Finance"]

/** open and onOpenChange hold the state in your code, here to change the button's label. */
export default function CollapsibleControlled() {
  const [open, setOpen] = React.useState(false)

  return (
    <Collapsible open={open} onOpenChange={setOpen} className="flex w-full max-w-xs flex-col items-start gap-2">
      <ul className="flex flex-col gap-1 font-sans text-body-sm text-foreground">
        {tags.map((tag) => (
          <li key={tag}>{tag}</li>
        ))}
      </ul>
      <CollapsibleContent>
        <ul className="flex flex-col gap-1 font-sans text-body-sm text-foreground">
          {more.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
      </CollapsibleContent>
      <CollapsibleTrigger render={<Button variant="link" size="sm" className="px-0" />}>
        {open ? "Show fewer teams" : `Show ${more.length} more teams`}
      </CollapsibleTrigger>
    </Collapsible>
  )
}
