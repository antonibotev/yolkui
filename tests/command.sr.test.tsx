import * as React from "react"
import { act } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import CommandChecked from "@/components/examples/command-checked"
import CommandDemo from "@/components/examples/command-demo"
import CommandDialogExample from "@/components/examples/command-dialog"
import { settle } from "./patterns/input"
import { listen, readThrough } from "./screen-reader"

// The virtual reader follows focus and live regions, not aria-activedescendant, so
// the item each arrow lights is checked through the field's aria-activedescendant in
// tests/command.test.tsx, and heard in VoiceOver and NVDA in the final pass.

type User = Parameters<Parameters<typeof listen>[1]>[0]

async function press(user: User, ...keys: string[]) {
  for (const key of keys) {
    await user.keyboard(key)
    await act(settle)
  }
}

describe("Command, what a screen reader says", () => {
  it("reads the field by its label, that its list is open and follows what is typed", async () => {
    expect(await listen(<CommandDemo />, async (user) => user.tab())).toEqual([
      "combobox, Commands, has popup listbox, expanded, active descendant Calendar, autocomplete in list, 1 control",
    ])
  })

  it("says CommandEmpty's text, politely, when nothing matches", async () => {
    const said = await listen(<CommandDemo />, async (user) => {
      await user.tab()
      await press(user, "z", "z")
    })
    expect(said.at(-1)).toBe("polite: No command found.")
  })

  it("says which command ran", async () => {
    const said = await listen(<CommandDemo />, async (user) => {
      await user.tab()
      await press(user, "p", "r", "o", "{Enter}")
    })
    expect(said.at(-1)).toBe("polite: Ran: Profile")
  })

  it("reads the list with its name, each group by its heading, and says a disabled command is disabled", async () => {
    const said = await readThrough(<CommandDemo />)
    expect(said).toContain("listbox, Commands, orientated vertically, active descendant Calendar")
    expect(said).toContain("group, Suggestions")
    expect(said).toContain("group, Settings")
    expect(said).toContain("option, Calendar, not selected, position 1, set size 3")
    expect(said).toContain("option, Calculator, not selected, disabled, position 3, set size 3")
    // A reader hears nothing of the empty message while there are commands.
    expect(said).not.toContain("No command found.")
  })

  it("says which time zone is the current choice", async () => {
    expect((await readThrough(<CommandChecked />)).filter((phrase) => phrase.includes("London"))).toEqual([
      "option, London (GMT), selected, position 3, set size 7",
    ])
  })

  it("names the palette as it opens, with focus in the field", async () => {
    const said = await listen(<CommandDialogExample />, async (user) => {
      await user.tab()
      await press(user, "{Enter}")
    })
    expect(said.slice(1)).toEqual([
      "dialog, Command palette, Search for a command to run.",
      "combobox, Commands, has popup listbox, expanded, active descendant Dashboard, autocomplete in list, 1 control",
    ])
  })
})
