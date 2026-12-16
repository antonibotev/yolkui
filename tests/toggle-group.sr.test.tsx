import * as React from "react"
import { describe, expect, it } from "vitest"

import ToggleGroupDemo from "@/components/examples/toggle-group-demo"
import ToggleGroupDisabled from "@/components/examples/toggle-group-disabled"
import ToggleGroupOutline from "@/components/examples/toggle-group-outline"
import { listen, readThrough } from "./screen-reader"

describe("Toggle Group, what a screen reader says", () => {
  it("says each item and whether it is pressed as Tab and the arrows move, and the new state after a press", async () => {
    expect(
      await listen(<ToggleGroupDemo />, async (user) => {
        await user.tab()
        await user.keyboard("{ArrowRight}")
        await user.keyboard(" ")
        await user.keyboard("{ArrowLeft}{ArrowRight}")
      }),
    ).toEqual(["button, Bold, pressed", "button, Italic, not pressed", "button, Bold, pressed", "button, Italic, pressed"])
  })

  it("says a disabled item is disabled, with its reason, and the arrows still reach it", async () => {
    const spoken = await listen(<ToggleGroupDisabled />, async (user) => {
      await user.tab()
      await user.keyboard("{ArrowRight}{ArrowRight}")
    })
    expect(spoken.at(-1)).toBe("button, Justify, Justify needs a column wider than 40 characters, disabled, not pressed")
  })

  it("names each of two groups, so a reader tells them apart", async () => {
    const groups = (await readThrough(<ToggleGroupOutline />)).filter((line) => line.includes("group"))
    expect(groups).toEqual(["group, Status", "end of group, Status", "group, Density", "end of group, Density"])
  })
})
