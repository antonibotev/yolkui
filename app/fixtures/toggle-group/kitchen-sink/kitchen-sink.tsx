"use client"

import * as React from "react"
import { DirectionProvider } from "@base-ui/react/direction-provider"
import { AlignCenter, AlignLeft, AlignRight } from "lucide-react"

import ToggleGroupDemo from "@/components/examples/toggle-group-demo"
import ToggleGroupDisabled from "@/components/examples/toggle-group-disabled"
import ToggleGroupItemState from "@/components/examples/toggle-group-item-state"
import ToggleGroupOutline from "@/components/examples/toggle-group-outline"
import ToggleGroupSingle from "@/components/examples/toggle-group-single"
import ToggleGroupSizes from "@/components/examples/toggle-group-sizes"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

function Controlled() {
  const [value, setValue] = React.useState<string[]>([])
  return (
    <div className="flex items-center gap-3">
      <ToggleGroup aria-label="Controlled alignment" value={value} onValueChange={setValue}>
        <ToggleGroupItem value="left" aria-label="Controlled left">
          <AlignLeft />
        </ToggleGroupItem>
        <ToggleGroupItem value="right" aria-label="Controlled right">
          <AlignRight />
        </ToggleGroupItem>
      </ToggleGroup>
      <output data-testid="controlled-value">{value.join(",")}</output>
    </div>
  )
}

/** Every variant on one page: the docs examples and the props they leave out. */
export function ToggleGroupKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["demo", <ToggleGroupDemo key="demo" />],
    ["single", <ToggleGroupSingle key="single" />],
    ["outline", <ToggleGroupOutline key="outline" />],
    ["sizes", <ToggleGroupSizes key="sizes" />],
    ["item state", <ToggleGroupItemState key="item-state" />],
    ["disabled", <ToggleGroupDisabled key="disabled" />],
    ["controlled", <Controlled key="controlled" />],
    [
      "disabled group",
      <ToggleGroup key="disabled-group" aria-label="Locked alignment" disabled defaultValue={["locked-left"]}>
        <ToggleGroupItem value="locked-left" aria-label="Locked left">
          <AlignLeft />
        </ToggleGroupItem>
        <ToggleGroupItem value="locked-center" aria-label="Locked center">
          <AlignCenter />
        </ToggleGroupItem>
      </ToggleGroup>,
    ],
    [
      "joined default",
      <ToggleGroup key="joined-default" aria-label="Joined alignment" spacing={0} defaultValue={["joined-center"]}>
        <ToggleGroupItem value="joined-left" aria-label="Joined left">
          <AlignLeft />
        </ToggleGroupItem>
        <ToggleGroupItem value="joined-center" aria-label="Joined center">
          <AlignCenter />
        </ToggleGroupItem>
        <ToggleGroupItem value="joined-right" aria-label="Joined right">
          <AlignRight />
        </ToggleGroupItem>
      </ToggleGroup>,
    ],
    [
      "spacing 2",
      <ToggleGroup key="spacing-2" aria-label="Wide alignment" spacing={2} variant="outline">
        <ToggleGroupItem value="wide-left" aria-label="Wide left">
          <AlignLeft />
        </ToggleGroupItem>
        <ToggleGroupItem value="wide-right" aria-label="Wide right">
          <AlignRight />
        </ToggleGroupItem>
      </ToggleGroup>,
    ],
    [
      "rtl",
      <DirectionProvider key="rtl" direction="rtl">
        <div dir="rtl" lang="ar">
          <ToggleGroup aria-label="المحاذاة" variant="outline" spacing={0} defaultValue={["يمين"]}>
            <ToggleGroupItem value="يمين">يمين</ToggleGroupItem>
            <ToggleGroupItem value="وسط">وسط</ToggleGroupItem>
            <ToggleGroupItem value="يسار">يسار</ToggleGroupItem>
          </ToggleGroup>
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
