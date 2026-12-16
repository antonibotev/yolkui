import * as React from "react"
import { describe, expect, it } from "vitest"

import ToggleDemo from "@/components/examples/toggle-demo"
import ToggleDisabled from "@/components/examples/toggle-disabled"
import ToggleItemState from "@/components/examples/toggle-item-state"
import { listen } from "./screen-reader"

describe("Toggle, what a screen reader says", () => {
  it("says the name and pressed or not pressed, and the new state when focus comes back", async () => {
    expect(
      await listen(<ToggleDemo />, async (user) => {
        await user.tab()
        await user.tab()
        await user.tab({ shift: true })
        await user.keyboard(" ")
        await user.tab()
        await user.tab({ shift: true })
      }),
    ).toEqual(["button, Bold, pressed", "button, Pin to top, not pressed", "button, Bold, pressed", "button, Pin to top, not pressed", "button, Bold, not pressed"])
  })

  it("says a disabled toggle is disabled, with its reason, and Tab still reaches it", async () => {
    expect(await listen(<ToggleDisabled />, (user) => user.tab())).toEqual(["button, Lock layer, Only the owner can lock layers, disabled, not pressed"])
  })

  it("keeps one name for an item toggle, the state only in pressed", async () => {
    expect(
      await listen(<ToggleItemState />, async (user) => {
        for (let i = 0; i < 3; i++) await user.tab()
      }),
    ).toEqual(["button, Bookmark, pressed", "button, Star, pressed", "button, Pin, pressed"])
  })
})
