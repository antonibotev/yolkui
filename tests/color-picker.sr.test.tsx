import * as React from "react"
import { describe, expect, it } from "vitest"

import ColorPickerDemo from "@/components/examples/color-picker-demo"
import ColorPickerPresets from "@/components/examples/color-picker-presets"
import ColorPickerAlpha from "@/components/examples/color-picker-alpha"
import { readThrough } from "./screen-reader"

describe("Color Picker, what a screen reader says", () => {
  it("says the picker by its name, then the area as a slider with both of its numbers, the hex field and the presets", async () => {
    expect(await readThrough(<ColorPickerDemo />)).toMatchInlineSnapshot(`
      [
        "group, Brand color",
        "slider, Saturation and brightness, orientated horizontally, max value 100, min value 0, current value Saturation 94%, brightness 91%",
        "group",
        "textbox, Hex color, #0ea5e9",
        "group, Presets",
        "button, Sky, pressed",
        "button, Emerald, not pressed",
        "button, Amber, not pressed",
        "button, Rose, not pressed",
        "button, Violet, not pressed",
        "button, Slate, not pressed",
        "end of group, Presets",
        "end of group, Brand color",
      ]
    `)
  })

  it("says each preset as a button that is pressed or not", async () => {
    expect(await readThrough(<ColorPickerPresets />)).toMatchInlineSnapshot(`
      [
        "group, Label color",
        "group, Label colors",
        "button, Red, not pressed",
        "button, Orange, not pressed",
        "button, Yellow, not pressed",
        "button, Green, not pressed",
        "button, Blue, pressed",
        "button, Purple, not pressed",
        "button, Pink, not pressed",
        "button, Gray, not pressed",
        "end of group, Label colors",
        "end of group, Label color",
        "paragraph",
        "Blue",
        "end of paragraph",
      ]
    `)
  })

  it("says a hex with its alpha in the field", async () => {
    expect(await readThrough(<ColorPickerAlpha />)).toMatchInlineSnapshot(`
      [
        "group, Overlay color",
        "slider, Saturation and brightness, orientated horizontally, max value 100, min value 0, current value Saturation 63%, brightness 96%",
        "group",
        "group",
        "textbox, Hex color, #8b5cf680",
        "end of group, Overlay color",
      ]
    `)
  })
})
