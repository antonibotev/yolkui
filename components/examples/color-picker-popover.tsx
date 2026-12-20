"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { ColorPicker, ColorPickerArea, ColorPickerAreaThumb, ColorPickerInput, ColorPickerSlider } from "@/components/ui/color-picker"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

/** The usual place for a picker: in a Popover whose button shows the color and its hex. */
export default function ColorPickerPopover() {
  const [color, setColor] = React.useState("#10b981")
  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button variant="outline">
            <span aria-hidden="true" style={{ backgroundColor: color }} className="size-4 rounded-sm ring-1 ring-hairline ring-inset forced-color-adjust-none" />
            <span>
              <span className="sr-only">Accent color, </span>
              <span className="font-mono">{color}</span>
            </span>
          </Button>
        }
      />
      <PopoverContent className="w-64">
        <ColorPicker aria-label="Accent color" value={color} onValueChange={setColor}>
          <ColorPickerArea>
            <ColorPickerAreaThumb />
          </ColorPickerArea>
          <ColorPickerSlider channel="hue" />
          <ColorPickerInput size="sm" />
        </ColorPicker>
      </PopoverContent>
    </Popover>
  )
}
