"use client"

import * as React from "react"

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"

/** A link into a closed, findable section, and a section that closes itself while it holds focus. */
export function AccordionFixture() {
  const [value, setValue] = React.useState<string[]>(["settings"])
  return (
    <div className="flex flex-col gap-8">
      <a href="#refund-window">Jump to the refund window</a>
      <Accordion hiddenUntilFound>
        <AccordionItem value="shipping">
          <AccordionTrigger>Shipping</AccordionTrigger>
          <AccordionContent>Orders leave the next working day.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="returns">
          <AccordionTrigger>Returns</AccordionTrigger>
          <AccordionContent>
            <p id="refund-window">The refund window is thirty days.</p>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
      <Accordion value={value} onValueChange={(next) => setValue(next as string[])}>
        <AccordionItem value="settings">
          <AccordionTrigger>Settings</AccordionTrigger>
          <AccordionContent>
            <button type="button" onClick={() => setValue([])}>
              Done
            </button>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  )
}
