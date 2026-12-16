import * as React from "react"
import { describe, expect, it } from "vitest"

import InputGroupAddons from "@/components/examples/input-group-addons"
import InputGroupSizes from "@/components/examples/input-group-sizes"
import { listen, readThrough } from "./screen-reader"

describe("Input Group, what a screen reader says", () => {
  it("says each field with the text beside it and its button on Tab, never the group or an icon", async () => {
    expect(
      await listen(<InputGroupAddons />, async (user) => {
        for (let i = 0; i < 4; i++) await user.tab()
      }),
    ).toEqual([
      "textbox, Search components, placeholder Search components",
      "textbox, Workspace address, yolkui, https:// .app",
      "textbox, Install command, npx @yolkui/cli add button, read only",
      "button, Copy, not disabled",
    ])
  })

  it("reads an addon's text with its field, and again beside it when read line by line", async () => {
    const said = await readThrough(<InputGroupAddons />)
    const field = said.indexOf("textbox, Workspace address, yolkui, https:// .app")
    expect(field).toBeGreaterThan(-1)
    expect(said.slice(field + 1, field + 3)).toEqual(["https://", ".app"])
  })

  it("names every size's field, the same way", async () => {
    const said = await listen(<InputGroupSizes />, async (user) => {
      for (let i = 0; i < 5; i++) await user.tab()
    })
    expect(said).toEqual(["xs", "sm", "default", "lg", "pill"].map((size) => `textbox, Search, ${size}, placeholder Search · ${size}`))
  })
})
