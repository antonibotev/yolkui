import * as React from "react"
import { describe, expect, it } from "vitest"

import ButtonDemo from "@/components/examples/button-demo"
import ButtonStates from "@/components/examples/button-states"
import { Button } from "@/components/ui/button"
import { listen } from "./screen-reader"

describe("Button, what a screen reader says", () => {
  it("says each button by its text, never its icon", async () => {
    expect(
      await listen(<ButtonDemo />, async (user) => {
        await user.tab()
        await user.tab()
      }),
    ).toEqual(["button, Cancel, not disabled", "button, Save changes, not disabled"])
  })

  it("keeps a loading button's name and says busy and disabled, and a disabled one disabled, still on Tab", async () => {
    const said = await listen(<ButtonStates />, async (user) => {
      for (let i = 0; i < 6; i++) await user.tab()
    })
    expect(said).toEqual([
      "button, Save changes, busy, disabled",
      "button, Delete project, busy, disabled",
      "button, Add item, busy, disabled",
      "button, Delete 3 files, not disabled",
      "button, Can’t publish yet, disabled",
      "button, Disabled, still focusable, disabled",
    ])
  })

  it("says an icon-only button by its aria-label", async () => {
    expect(
      await listen(
        <Button size="icon" aria-label="Add item">
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M8 3v10M3 8h10" />
          </svg>
        </Button>,
        (user) => user.tab(),
      ),
    ).toEqual(["button, Add item, not disabled"])
  })

  it("says pressed or not pressed on a toggle", async () => {
    expect(
      await listen(<Button aria-pressed>Bold</Button>, (user) => user.tab()),
    ).toEqual(["button, Bold, not disabled, pressed"])
  })
})
