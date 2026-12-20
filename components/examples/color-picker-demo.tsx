"use client"

import * as React from "react"

import { ColorPicker, ColorPickerArea, ColorPickerAreaThumb, ColorPickerInput, ColorPickerSlider, ColorPickerSwatch, ColorPickerSwatches, ColorPickerSwatchItem } from "@/components/ui/color-picker"

const presets = [
  { name: "Sky", value: "#0ea5e9" },
  { name: "Emerald", value: "#10b981" },
  { name: "Amber", value: "#f59e0b" },
  { name: "Rose", value: "#f43f5e" },
  { name: "Violet", value: "#8b5cf6" },
  { name: "Slate", value: "#475569" },
]

/** Every part at once: drag in the area, move the hue, type a hex and press Enter, or press a preset. They all edit one color. */
export default function ColorPickerDemo() {
  const [color, setColor] = React.useState("#0ea5e9")
  return (
    <ColorPicker aria-label="Brand color" value={color} onValueChange={setColor}>
      <ColorPickerArea>
        <ColorPickerAreaThumb />
      </ColorPickerArea>
      <ColorPickerSlider channel="hue" />
      <div className="flex items-center gap-2">
        <ColorPickerSwatch />
        <ColorPickerInput size="sm" />
      </div>
      <ColorPickerSwatches>
        {presets.map((preset) => (
          <ColorPickerSwatchItem key={preset.value} value={preset.value} aria-label={preset.name} />
        ))}
      </ColorPickerSwatches>
    </ColorPicker>
  )
}
