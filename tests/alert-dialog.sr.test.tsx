import * as React from "react"
import { act } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import AlertDialogAsync from "@/components/examples/alert-dialog-async"
import AlertDialogDemo from "@/components/examples/alert-dialog-demo"
import AlertDialogFromMenu from "@/components/examples/alert-dialog-from-menu"
import AlertDialogMedia from "@/components/examples/alert-dialog-media"
import { settle } from "./patterns/input"
import { listen } from "./screen-reader"

type User = Parameters<Parameters<typeof listen>[1]>[0]

async function press(user: User, ...keys: string[]) {
  for (const key of keys) {
    await user.keyboard(key)
    await act(settle)
  }
}

// The virtual reader takes every alertdialog for an assertive live region and reads
// its title again on each attribute Base UI sets as it opens (aria-labelledby,
// aria-describedby, the end of the fade). Live regions announce added content and
// text, not attributes, so real readers do not; those lines are left out here.
const heard = (said: string[]) => said.filter((phrase) => !phrase.startsWith("assertive:"))

describe("Alert Dialog, what a screen reader says", () => {
  it("says the trigger opens a dialog, then the alert's question and message, then Cancel", async () => {
    expect(
      heard(
        await listen(<AlertDialogDemo />, async (user) => {
          await user.tab()
          await press(user, "{Enter}")
        }),
      ),
    ).toEqual([
      "button, Delete project, not disabled, not expanded, has popup dialog",
      "alertdialog, Delete “Yolk website”?, Its pages and files are removed for everyone. This cannot be undone.",
      "button, Cancel, not disabled",
    ])
  })

  it("says the two answers as Tab goes round, and the trigger again on Escape", async () => {
    const said = heard(
      await listen(<AlertDialogDemo />, async (user) => {
        await user.tab()
        await press(user, "{Enter}")
        await user.tab()
        await act(settle)
        await user.tab()
        await act(settle)
        await press(user, "{Escape}")
      }),
    )
    expect(said.slice(2)).toEqual([
      "button, Cancel, not disabled",
      "button, Delete project, not disabled",
      "button, Cancel, not disabled",
      "button, Delete project, not disabled, not expanded, has popup dialog",
    ])
  })

  it("never reads the icon tile, only the question and the message", async () => {
    const said = heard(
      await listen(<AlertDialogMedia />, async (user) => {
        await user.tab()
        await press(user, "{Enter}")
      }),
    )
    expect(said[1]).toBe(
      "alertdialog, Delete this chat?, Its messages and files are removed for everyone in it. This cannot be undone.",
    )
  })

  it("says the work started once, politely, when the action loads", { tags: ["@enhancement"] }, async () => {
    const said = heard(
      await listen(<AlertDialogAsync />, async (user) => {
        await user.tab()
        await press(user, "{Enter}")
        await user.tab()
        await act(settle)
        await press(user, "{Enter}")
        await act(() => new Promise((resolve) => setTimeout(resolve, 150)))
      }),
    )
    expect(said.filter((phrase) => phrase.startsWith("polite:"))).toHaveLength(1)
    expect(said.at(-1)).toMatch(/^polite: /)
  })

  it("from a menu, says the alert, and the menu's button again when it closes", async () => {
    const said = heard(
      await listen(<AlertDialogFromMenu />, async (user) => {
        await user.tab()
        await press(user, "{Enter}", "{End}", "{Enter}")
        await press(user, "{Escape}")
      }),
    )
    expect(said).toContain("alertdialog, Delete “Yolk website”?, Its pages and files are removed for everyone. This cannot be undone.")
    expect(said.at(-1)).toMatch(/^button, Project actions/)
  })
})
