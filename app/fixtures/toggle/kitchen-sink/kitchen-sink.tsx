"use client"

import * as React from "react"
import { Bold, Bookmark, Italic } from "lucide-react"

import ToggleDemo from "@/components/examples/toggle-demo"
import ToggleDisabled from "@/components/examples/toggle-disabled"
import ToggleItemState from "@/components/examples/toggle-item-state"
import ToggleOutline from "@/components/examples/toggle-outline"
import ToggleSizes from "@/components/examples/toggle-sizes"
import { Toggle } from "@/components/ui/toggle"

function Controlled() {
  const [pressed, setPressed] = React.useState(false)
  return (
    <div className="flex items-center gap-3">
      <Toggle aria-label="Italic" pressed={pressed} onPressedChange={setPressed}>
        <Italic />
      </Toggle>
      <output data-testid="controlled-pressed">{String(pressed)}</output>
    </div>
  )
}

/** Every variant on one page: the docs examples and the props they leave out. */
export function ToggleKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["demo", <ToggleDemo key="demo" />],
    ["outline", <ToggleOutline key="outline" />],
    ["sizes", <ToggleSizes key="sizes" />],
    ["item state", <ToggleItemState key="item-state" />],
    ["disabled", <ToggleDisabled key="disabled" />],
    ["controlled", <Controlled key="controlled" />],
    [
      "pressed in every variant",
      <div key="pressed" className="flex gap-3">
        <Toggle aria-label="Default on" defaultPressed>
          <Bold />
        </Toggle>
        <Toggle aria-label="Outline on" variant="outline" defaultPressed>
          <Bold />
        </Toggle>
        <Toggle aria-label="Ghost on" variant="ghost" fill defaultPressed>
          <Bookmark />
        </Toggle>
        <Toggle aria-label="Disabled on" disabled defaultPressed>
          <Italic />
        </Toggle>
      </div>,
    ],
    [
      "rtl",
      <div key="rtl" dir="rtl" lang="ar">
        <Toggle defaultPressed>
          <Bookmark />
          تثبيت
        </Toggle>
      </div>,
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
