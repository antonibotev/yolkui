import * as React from "react"
import { describe, expect, it } from "vitest"

import InputAddons from "@/components/examples/input-addons"
import InputForm from "@/components/examples/input-form"
import InputStates from "@/components/examples/input-states"
import { PasswordInput } from "@/components/ui/input"
import { listen } from "./screen-reader"

// The virtual reader takes FieldError (role alert) for an assertive live region and
// reads it again on attributes Base UI sets on it; real readers do not (Checkbox's
// reader test proves its text never changes). Those lines are left out here.
const heard = (said: string[]) => said.filter((phrase) => !phrase.startsWith("assertive:"))

async function tabThrough(ui: React.ReactElement, stops: number) {
  return heard(
    await listen(ui, async (user) => {
      for (let i = 0; i < stops; i++) await user.tab()
    }),
  )
}

describe("Input, what a screen reader says", () => {
  it("says each state: the placeholder when empty, the value, invalid and read only, and Tab skips a disabled field", async () => {
    expect(await tabThrough(<InputStates />, 4)).toEqual([
      "textbox, Rest, placeholder you@example.com",
      "textbox, Filled, ada@yolkui.com",
      "textbox, Invalid, ada@yolkui, invalid",
      "textbox, Read-only, ada@yolkui.com, read only",
    ])
  })

  it("says a search field, its clear button, the show-password toggle and a number field with its unit", async () => {
    const said = await tabThrough(<InputAddons />, 5)
    expect(said[0]).toBe("searchbox, Search components, Button group")
    expect(said[1]).toBe("button, Clear search, not disabled")
    // jsdom's reader has no role for a password field (real ones say "secure text field").
    expect(said[3]).toBe("button, Show password, not disabled, not pressed")
    expect(said[4]).toBe("spinbutton, Weight, 72, kg")
  })

  it("reads a form's labels, required, optional, descriptions and the error, and leaves the asterisk out", async () => {
    const said = await tabThrough(<InputForm />, 8)
    expect(said).toContain("textbox, Website URL, https://, placeholder example.com, required")
    expect(said).toContain("textbox, Email, me@email.com, required")
    expect(said).toContain("textbox, Email (optional), me@email.co, We won’t spam you, we promise :)")
    expect(said).toContain("textbox, Email, me@email.com, Used for sign-in and receipts. We won’t spam you, we promise :), required")
    expect(said).toContain("textbox, Email, me@email, Used for sign-in and receipts. That’s not a valid email address, invalid, required")
    expect(said.some((phrase) => phrase.includes("*"))).toBe(false)
  })

  it("says the toggle is pressed once the password shows", async () => {
    expect(
      await listen(<PasswordInput aria-label="Password" defaultValue="secret" />, async (user) => {
        await user.tab()
        await user.tab()
        await user.keyboard("{Enter}")
        await user.tab({ shift: true })
        await user.tab()
      }),
    ).toContain("button, Show password, not disabled, pressed")
  })
})
