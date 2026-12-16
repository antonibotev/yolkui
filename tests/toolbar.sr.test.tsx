import * as React from "react"
import { describe, expect, it } from "vitest"

import ToolbarDemo from "@/components/examples/toolbar-demo"
import ToolbarDisabled from "@/components/examples/toolbar-disabled"
import ToolbarVertical from "@/components/examples/toolbar-vertical"
import { listen, readThrough } from "./screen-reader"

describe("Toolbar, what a screen reader says", () => {
  it("says the toolbar's name and orientation, its groups and separators, top to bottom", async () => {
    const said = (await readThrough(<ToolbarDemo />)).filter((line) => /toolbar|group|separator/.test(line))
    expect(said).toEqual([
      "toolbar, Text formatting, orientated horizontally",
      "group, Style",
      "end of group, Style",
      // The virtual reader gives every separator ARIA's default range; real readers do not.
      "separator, orientated vertically, max value 100, min value 0",
      "group, Alignment",
      "end of group, Alignment",
      "separator, orientated vertically, max value 100, min value 0",
      "end of toolbar, Text formatting, orientated horizontally",
    ])
  })

  it("says each item, pressed or not, as the arrows cross from one group to the next", async () => {
    expect(
      await listen(<ToolbarDemo />, async (user) => {
        await user.tab()
        await user.keyboard("{ArrowRight}{ArrowRight}{ArrowRight}")
        await user.keyboard("{End}")
      }),
      // Base UI marks every enabled toolbar item aria-disabled="false"; real readers stay silent on it.
    ).toEqual([
      "button, Bold, not disabled, pressed",
      "button, Italic, not disabled, not pressed",
      "button, Underline, not disabled, not pressed",
      "button, Align left, not disabled, pressed",
      "button, Comment, not disabled",
    ])
  })

  it("says a disabled button is disabled, with its reason", async () => {
    const spoken = await listen(<ToolbarDisabled />, async (user) => {
      await user.tab()
      await user.keyboard("{End}")
    })
    expect(spoken.at(-1)).toBe("button, Rewrite, Select some text first, disabled")
  })

  it("says the vertical toolbar is vertical", async () => {
    expect((await readThrough(<ToolbarVertical />)).find((line) => line.startsWith("toolbar"))).toBe("toolbar, Canvas tools, orientated vertically")
  })
})
