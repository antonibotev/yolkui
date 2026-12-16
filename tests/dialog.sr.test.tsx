import * as React from "react"
import { act } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import DialogConfirmClose from "@/components/examples/dialog-confirm-close"
import DialogDemo from "@/components/examples/dialog-demo"
import DialogLoading from "@/components/examples/dialog-loading"
import DialogNoCloseButton from "@/components/examples/dialog-no-close-button"
import { settle } from "./patterns/input"
import { listen } from "./screen-reader"

type User = Parameters<Parameters<typeof listen>[1]>[0]

async function press(user: User, ...keys: string[]) {
  for (const key of keys) {
    await user.keyboard(key)
    await act(settle)
  }
}

async function tab(user: User, times = 1) {
  for (let i = 0; i < times; i++) {
    await user.tab()
    await act(settle)
  }
}

describe("Dialog, what a screen reader says", () => {
  it("says the trigger opens a dialog, then the dialog's name and description, then the first field", async () => {
    expect(
      await listen(<DialogDemo />, async (user) => {
        await tab(user)
        await press(user, "{Enter}")
      }),
    ).toEqual([
      "button, Edit project, not disabled, not expanded, has popup dialog",
      "dialog, Edit project, Your team sees the name in the sidebar.",
      "textbox, Name, Yolk website",
    ])
  })

  it("says each control as Tab goes round inside, the × last, and the trigger again on Escape", async () => {
    const said = await listen(<DialogDemo />, async (user) => {
      await tab(user)
      await press(user, "{Enter}")
      await tab(user, 5)
      await press(user, "{Escape}")
    })
    expect(said.slice(3)).toEqual([
      "combobox, Visibility, has popup listbox, not expanded",
      "button, Cancel, not disabled",
      "button, Save, not disabled",
      "button, Close, not disabled",
      "textbox, Name, Yolk website",
      "button, Edit project, not disabled, not expanded, has popup dialog",
    ])
  })

  it("says the footer's Close button where the × would be", async () => {
    const said = await listen(<DialogNoCloseButton />, async (user) => {
      await tab(user)
      await press(user, "{Enter}")
      await tab(user, 2)
    })
    expect(said.at(-1)).toBe("button, Close, not disabled")
    expect(said.filter((phrase) => phrase.startsWith("button, Close"))).toHaveLength(1)
  })

  it("says the loading text once when a save starts, though the page behind is hidden", { tags: ["@enhancement"] }, async () => {
    const said = await listen(<DialogLoading />, async (user) => {
      await tab(user)
      await press(user, "{Enter}")
      await tab(user, 2)
      await press(user, "{Enter}")
      await act(() => new Promise((resolve) => setTimeout(resolve, 150)))
    })
    expect(said.slice(-2)).toEqual(["button, Save, not disabled", "polite: Saving"])
  })

  it("says the alert's name and description when it opens over a dialog, focus on the safe choice", async () => {
    const said = await listen(<DialogConfirmClose />, async (user) => {
      await tab(user)
      await press(user, "{Enter}", "x", "{Escape}")
    })
    expect(said).toContain("alertdialog, Discard changes?, You changed the name. Your changes will be lost.")
    const opened = said.indexOf("alertdialog, Discard changes?, You changed the name. Your changes will be lost.")
    expect(said.slice(opened + 1).filter((phrase) => !phrase.startsWith("assertive:"))).toEqual(["button, Keep editing, not disabled"])
  })
})
