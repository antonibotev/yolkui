import * as React from "react"
import { describe, expect, it } from "vitest"

import KbdDemo from "@/components/examples/kbd-demo"
import KbdIcons from "@/components/examples/kbd-icons"
import KbdButton from "@/components/examples/kbd-button"
import { readThrough } from "./screen-reader"

describe("Kbd, what a screen reader says", () => {
  it("says each key by its word, a symbol by the word hidden beside it", async () => {
    expect(await readThrough(<KbdDemo />)).toMatchInlineSnapshot(`
      [
        "Command",
        "Shift",
        "Option",
        "Control",
        "Ctrl",
        "+",
        "B",
      ]
    `)
  })

  it("says the word of a key drawn as an icon", async () => {
    expect(await readThrough(<KbdIcons />)).toMatchInlineSnapshot(`
      [
        "Up",
        "Down",
        "Move",
        "Enter",
        "Open",
        "Esc",
        "Close",
      ]
    `)
  })

  it("says a key inside a button as part of the button's name", async () => {
    expect(await readThrough(<KbdButton />)).toMatchInlineSnapshot(`
      [
        "button, AcceptEnter, not disabled",
        "Accept",
        "Enter",
        "end of button, AcceptEnter, not disabled",
        "button, CancelEsc, not disabled",
        "Cancel",
        "Esc",
        "end of button, CancelEsc, not disabled",
        "button, SendCommand Enter, not disabled",
        "Send",
        "Command Enter",
        "end of button, SendCommand Enter, not disabled",
        "status",
      ]
    `)
  })
})
