import * as React from "react"
import { act } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import TooltipDemo from "@/components/examples/tooltip-demo"
import TooltipDisabled from "@/components/examples/tooltip-disabled"
import TooltipSides from "@/components/examples/tooltip-sides"
import { settle } from "./patterns/input"
import { listen } from "./screen-reader"

type User = Parameters<Parameters<typeof listen>[1]>[0]

async function tab(user: User, times: number) {
  for (let i = 0; i < times; i++) {
    await user.tab()
    await act(settle)
  }
}

describe("Tooltip, what a screen reader says", () => {
  it("says a type=label tooltip once, as the button's name, with its shortcut", async () => {
    expect(await listen(<TooltipDemo />, (user) => tab(user, 2))).toEqual([
      "button, Bold, not disabled, key shortcuts Meta+B",
      "button, Italic, not disabled, key shortcuts Meta+I",
    ])
  })

  it("says a tooltip as the button's description, after its name", async () => {
    expect(await listen(<TooltipSides />, (user) => tab(user, 2))).toEqual([
      "button, Top, Shown at the top, not disabled",
      "button, Bottom, Shown at the bottom, not disabled",
    ])
  })

  it("says why a disabled button is disabled, and that it is", { tags: ["@enhancement"] }, async () => {
    expect(await listen(<TooltipDisabled />, (user) => tab(user, 1))).toEqual([
      "button, Publish, Only owners can publish this project, disabled",
    ])
  })

  it("says nothing more when the tooltip shows or Escape hides it", async () => {
    const said = await listen(<TooltipSides />, async (user) => {
      await tab(user, 1)
      await user.keyboard("{Escape}")
      await act(settle)
    })
    expect(said).toEqual(["button, Top, Shown at the top, not disabled"])
  })
})
