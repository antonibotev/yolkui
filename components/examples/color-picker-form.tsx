"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { ColorPicker, ColorPickerInput, ColorPickerSlider, ColorPickerSwatch } from "@/components/ui/color-picker"

/** In a form the color goes out under `name` as hex. A hue slider and a hex field are enough for a small picker. */
export default function ColorPickerForm() {
  const [sent, setSent] = React.useState("")
  return (
    <form
      className="flex w-full max-w-64 flex-col items-start gap-3"
      onSubmit={(event) => {
        event.preventDefault()
        setSent(`Sent color=${new FormData(event.currentTarget).get("color")}`)
      }}
    >
      <span id="color-picker-form-label" className="text-body-sm font-medium">
        Calendar color
      </span>
      <ColorPicker aria-labelledby="color-picker-form-label" name="color" defaultValue="#f43f5e">
        <ColorPickerSlider channel="hue" />
        <div className="flex items-center gap-2">
          <ColorPickerSwatch />
          <ColorPickerInput size="sm" />
        </div>
      </ColorPicker>
      <Button type="submit">Save</Button>
      <p aria-live="polite" className="min-h-5 text-body-sm text-muted-foreground">
        {sent}
      </p>
    </form>
  )
}
