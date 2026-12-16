"use client"

import * as React from "react"
import { DirectionProvider } from "@base-ui/react/direction-provider"
import { ChevronRight, Plus } from "lucide-react"

import ButtonDemo from "@/components/examples/button-demo"
import ButtonIcons from "@/components/examples/button-icons"
import ButtonPill from "@/components/examples/button-pill"
import ButtonStates from "@/components/examples/button-states"
import ButtonVariants from "@/components/examples/button-variants"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

function InAForm() {
  const [sent, setSent] = React.useState(0)
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        setSent((n) => n + 1)
      }}
      className="flex items-center gap-3"
    >
      <Button variant="outline">Preview</Button>
      <Button type="submit">Send</Button>
      <output data-testid="sent">{sent}</output>
    </form>
  )
}

/** Every variant on one page: the docs examples and the props they leave out. */
export function ButtonKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["demo", <ButtonDemo key="demo" />],
    ["variants", <ButtonVariants key="variants" />],
    ["pill", <ButtonPill key="pill" />],
    ["icons", <ButtonIcons key="icons" />],
    ["states", <ButtonStates key="states" />],
    [
      "disabled with a tooltip",
      <Tooltip key="tooltip">
        <TooltipTrigger render={<Button disabled>Publish</Button>} />
        <TooltipContent>Add a title first</TooltipContent>
      </Tooltip>,
    ],
    ["in a form", <InAForm key="form" />],
    [
      "rtl",
      <DirectionProvider key="rtl" direction="rtl">
        <div dir="rtl" lang="ar" className="flex gap-3">
          <Button>
            <Plus />
            أضف عنصرًا
          </Button>
          <Button variant="outline">
            التالي
            <ChevronRight />
          </Button>
        </div>
      </DirectionProvider>,
    ],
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
