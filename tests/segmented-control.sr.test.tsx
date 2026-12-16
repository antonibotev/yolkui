import * as React from "react"
import { describe, expect, it } from "vitest"

import SegmentedControlDemo from "@/components/examples/segmented-control-demo"
import SegmentedControlDisabled from "@/components/examples/segmented-control-disabled"
import { listen, readThrough } from "./screen-reader"

describe("Segmented Control, what a screen reader says", () => {
  it("says the group's name and each item with its place and whether it is selected", async () => {
    expect((await readThrough(<SegmentedControlDemo />)).filter((line) => line !== "status")).toEqual([
      "radiogroup, Range",
      "radio, Day, not checked, position 1, set size 3",
      "radio, Week, checked, position 2, set size 3",
      "radio, Month, not checked, position 3, set size 3",
      "end of radiogroup, Range",
    ])
  })

  it("says the newly selected item as the arrows move", async () => {
    expect(
      await listen(<SegmentedControlDemo />, async (user) => {
        await user.tab()
        await user.keyboard("{ArrowRight}")
      }),
    ).toEqual(["radio, Week, checked, position 2, set size 3", "radio, Month, checked, position 3, set size 3"])
  })

  it("says a disabled item is disabled, with its reason, and not selected", async () => {
    const spoken = await listen(<SegmentedControlDisabled />, async (user) => {
      await user.tab()
      await user.keyboard("{ArrowLeft}")
    })
    expect(spoken.at(-1)).toBe("radio, Same day, Only for orders placed before 14:00, not checked, disabled, position 3, set size 3")
  })
})
