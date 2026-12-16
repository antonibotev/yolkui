import * as React from "react"
import { act } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import ComboboxDemo from "@/components/examples/combobox-demo"
import ComboboxDisabled from "@/components/examples/combobox-disabled"
import ComboboxMultiple from "@/components/examples/combobox-multiple"
import ComboboxReadOnly from "@/components/examples/combobox-read-only"
import { settle } from "./patterns/input"
import { listen } from "./screen-reader"

// The virtual reader follows focus and live regions, not aria-activedescendant, so
// the item each arrow lights is checked through the field's aria-activedescendant in
// tests/combobox.test.tsx, and heard in VoiceOver and NVDA in the final pass.

type User = Parameters<Parameters<typeof listen>[1]>[0]

async function press(user: User, ...keys: string[]) {
  for (const key of keys) {
    await user.keyboard(key)
    await act(settle)
  }
}

describe("Combobox, what a screen reader says", () => {
  it("reads the field by its label and description, that it opens a list which follows what is typed", async () => {
    expect(await listen(<ComboboxDemo />, async (user) => user.tab())).toEqual([
      "combobox, Framework, Used for the project template., has popup listbox, not expanded, autocomplete in list",
    ])
  })

  it("says ComboboxEmpty's text, politely, when nothing matches", async () => {
    const said = await listen(<ComboboxDemo />, async (user) => {
      await user.tab()
      await press(user, "z", "z")
    })
    // Base UI adds a word joiner (U+2060) when the same text is announced again, so it is heard twice.
    expect(said.at(-1)?.replace(/\u2060/g, "")).toBe("polite: No framework found.")
  })

  it("reads the + button with its label, how many are chosen, how to reach them, and that it opens a dialog", async () => {
    expect(await listen(<ComboboxMultiple />, async (user) => {
      await user.tab()
      await user.tab()
    })).toEqual([
      "combobox, Frameworks, Pick any you work in. 2 selected. Press Left Arrow to reach them., has popup dialog, not expanded",
    ])
  })

  it("says read-only fields are read only, with their values", async () => {
    expect(await listen(<ComboboxReadOnly />, async (user) => {
      await user.tab()
      await user.tab()
    })).toEqual([
      "combobox, Framework, Next.js, Set when the project was created., has popup listbox, not expanded, no autocomplete, read only",
      "combobox, Frameworks, Only an admin can change them. 2 selected. Press Left Arrow to reach them., has popup dialog, not expanded, read only",
    ])
  })

  it("never stops on a disabled field: Tab passes it, as a disabled input", async () => {
    expect(await listen(<ComboboxDisabled />, async (user) => user.tab())).toEqual([])
  })
})
