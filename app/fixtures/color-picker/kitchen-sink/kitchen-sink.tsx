"use client"

import * as React from "react"

import ColorPickerAlpha from "@/components/examples/color-picker-alpha"
import ColorPickerDemo from "@/components/examples/color-picker-demo"
import ColorPickerDisabled from "@/components/examples/color-picker-disabled"
import ColorPickerForm from "@/components/examples/color-picker-form"
import ColorPickerPopover from "@/components/examples/color-picker-popover"
import ColorPickerPresets from "@/components/examples/color-picker-presets"
import ColorPickerRtl from "@/components/examples/color-picker-rtl"

/** Every variant on one page: the docs examples and the props they leave out. */
export function ColorPickerKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["alpha", <ColorPickerAlpha key="color-picker-alpha" />],
    ["demo", <ColorPickerDemo key="color-picker-demo" />],
    ["disabled", <ColorPickerDisabled key="color-picker-disabled" />],
    ["form", <ColorPickerForm key="color-picker-form" />],
    ["popover", <ColorPickerPopover key="color-picker-popover" />],
    ["presets", <ColorPickerPresets key="color-picker-presets" />],
    ["rtl", <ColorPickerRtl key="color-picker-rtl" />],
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
