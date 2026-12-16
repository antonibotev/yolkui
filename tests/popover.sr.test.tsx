import * as React from "react"
import { act } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import PopoverActions from "@/components/examples/popover-actions"
import PopoverDemo from "@/components/examples/popover-demo"
import { settle } from "./patterns/input"
import { listen } from "./screen-reader"

type User = Parameters<Parameters<typeof listen>[1]>[0]

async function press(user: User, ...keys: string[]) {
  for (const key of keys) {
    await user.keyboard(key)
    await act(settle)
  }
}

describe("Popover, what a screen reader says", () => {
  it("says the trigger opens a dialog, then the popover's name and description, then the first field", async () => {
    expect(
      await listen(<PopoverDemo />, async (user) => {
        await user.tab()
        await press(user, "{Enter}")
      }),
    ).toEqual([
      "button, Dimensions, not disabled, not expanded, has popup dialog",
      "dialog, Dimensions, Set the size of the layer.",
      "textbox, Width, 100%",
    ])
  })

  it("says each field as Tab moves inside, and the trigger, closed, again on Escape", async () => {
    const said = await listen(<PopoverDemo />, async (user) => {
      await user.tab()
      await press(user, "{Enter}")
      await user.tab()
      await act(settle)
      await user.tab()
      await act(settle)
      await press(user, "{Escape}")
    })
    expect(said.slice(3)).toEqual([
      "textbox, Max. width, 300px",
      "textbox, Height, 25px",
      "button, Dimensions, not disabled, not expanded, has popup dialog",
    ])
  })

  it("says a popover with no description by its title alone, then its buttons", async () => {
    const said = await listen(<PopoverActions />, async (user) => {
      await user.tab()
      await press(user, "{Enter}")
      await user.tab()
      await act(settle)
      await user.tab()
      await act(settle)
    })
    expect(said.slice(1)).toEqual([
      "dialog, Send feedback",
      "textbox, Your feedback, placeholder What could be better?",
      "button, Cancel, not disabled",
      "button, Send, not disabled",
    ])
  })
})
