"use client"

import * as React from "react"

import { ColorPicker, ColorPickerSwatches, ColorPickerSwatchItem } from "@/components/ui/color-picker"

const labels = [
  { name: "Red", value: "#ef4444" },
  { name: "Orange", value: "#f97316" },
  { name: "Yellow", value: "#eab308" },
  { name: "Green", value: "#22c55e" },
  { name: "Blue", value: "#3b82f6" },
  { name: "Purple", value: "#a855f7" },
  { name: "Pink", value: "#ec4899" },
  { name: "Gray", value: "#6b7280" },
]

/** Presets alone, for a label or a folder color: each a button with its name, and an outline on the chosen one. */
export default function ColorPickerPresets() {
  const [color, setColor] = React.useState("#3b82f6")
  return (
    <div className="flex flex-col gap-2">
      <ColorPicker aria-label="Label color" value={color} onValueChange={setColor}>
        <ColorPickerSwatches aria-label="Label colors">
          {labels.map((label) => (
            <ColorPickerSwatchItem key={label.value} value={label.value} aria-label={label.name} />
          ))}
        </ColorPickerSwatches>
      </ColorPicker>
      <p aria-live="polite" className="text-body-sm text-muted-foreground">
        {labels.find((label) => label.value === color)?.name ?? color}
      </p>
    </div>
  )
}
