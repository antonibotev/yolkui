"use client"

import * as React from "react"

import AccordionBorders from "@/components/examples/accordion-borders"
import AccordionCard from "@/components/examples/accordion-card"
import AccordionDemo from "@/components/examples/accordion-demo"
import AccordionDisabled from "@/components/examples/accordion-disabled"
import AccordionFind from "@/components/examples/accordion-find"
import AccordionMultiple from "@/components/examples/accordion-multiple"
import AccordionRtl from "@/components/examples/accordion-rtl"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"

/** Three sections named after the variant, so no two regions on the page share a name. */
function Sections({ name, panelRole, ...props }: React.ComponentProps<typeof Accordion> & { name: string; panelRole?: "group" }) {
  return (
    <Accordion {...props}>
      {["one", "two", "three"].map((value) => (
        <AccordionItem key={value} value={value}>
          <AccordionTrigger>
            {name}, section {value}
          </AccordionTrigger>
          <AccordionContent role={panelRole}>The text of section {value}.</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  )
}

function Controlled() {
  const [value, setValue] = React.useState<string[]>(["one"])
  return <Sections name="Controlled" value={value} onValueChange={setValue} />
}

/** Every variant on one page: the docs examples and the props they leave out. */
export function AccordionKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["demo", <AccordionDemo key="demo" />],
    ["multiple", <AccordionMultiple key="multiple" />],
    ["disabled", <AccordionDisabled key="disabled" />],
    ["borders", <AccordionBorders key="borders" />],
    ["card", <AccordionCard key="card" />],
    ["find", <AccordionFind key="find" />],
    ["rtl", <AccordionRtl key="rtl" />],
    ["keep mounted", <Sections key="keep" name="Kept" keepMounted />],
    ["controlled", <Controlled key="controlled" />],
    ["disabled root", <Sections key="disabled-root" name="Disabled" disabled />],
    ["multiple, sections as groups", <Sections key="groups" name="Grouped" multiple defaultValue={["one", "two"]} panelRole="group" />],
  ]
  return (
    <div className="flex flex-col gap-12">
      {variants.map(([name, node]) => (
        <section key={name} aria-label={name} data-variant={name}>
          {node}
        </section>
      ))}
    </div>
  )
}
