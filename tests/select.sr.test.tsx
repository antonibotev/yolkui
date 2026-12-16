import * as React from "react"
import { act } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import SelectDemo from "@/components/examples/select-demo"
import SelectDisabled from "@/components/examples/select-disabled"
import SelectGroups from "@/components/examples/select-groups"
import SelectMultiple from "@/components/examples/select-multiple"
import SelectReadOnly from "@/components/examples/select-read-only"
import { settle } from "./patterns/input"
import { listen, readThrough } from "./screen-reader"

type User = Parameters<Parameters<typeof listen>[1]>[0]

async function press(user: User, ...keys: string[]) {
  for (const key of keys) {
    await user.keyboard(key)
    await act(settle)
  }
}

describe("Select, what a screen reader says", () => {
  it("reads the trigger by its label and description, that it opens a list, then the chosen value", async () => {
    const said = await readThrough(<SelectDemo />)
    const at = said.indexOf("combobox, Fruit, Delivered on Thursdays., has popup listbox, not expanded")
    expect(at).toBeGreaterThan(-1)
    // The value, once: the sizers that hold the trigger's width are never read.
    expect(said[at + 1]).toBe("Banana")
    expect(said.filter((phrase) => ["Apple", "Blueberry", "Grapes", "Pineapple"].includes(phrase))).toEqual([])
  })

  it("says each item as focus moves, whether it is chosen, and where it sits in the list", async () => {
    expect(await listen(<SelectDemo />, async (user) => {
      await user.tab()
      await press(user, "{ArrowDown}", "{ArrowDown}", "{Enter}")
    })).toEqual([
      "combobox, Fruit, Delivered on Thursdays., has popup listbox, not expanded",
      "option, Banana, selected, position 2, set size 5",
      "option, Blueberry, not selected, position 3, set size 5",
      "combobox, Fruit, Delivered on Thursdays., has popup listbox, not expanded",
    ])
  })

  it("says a disabled item is disabled as the arrows reach it", async () => {
    const said = await listen(<SelectGroups />, async (user) => {
      await user.tab()
      await press(user, "{ArrowDown}", "{ArrowDown}", "{ArrowDown}")
    })
    expect(said.at(-1)).toBe("option, Durian (sold out), not selected, disabled, position 3, set size 3")
  })

  it("says every chosen item is selected with multiple", async () => {
    expect(await listen(<SelectMultiple />, async (user) => {
      await user.tab()
      await press(user, "{ArrowDown}", "{ArrowDown}")
    })).toEqual([
      "combobox, Languages, Pick any you work in., has popup listbox, not expanded",
      "option, JavaScript, selected, position 1, set size 5",
      "option, TypeScript, selected, position 2, set size 5",
    ])
  })

  it("says a disabled trigger is disabled, with its reason, and Tab still reaches it", async () => {
    expect(await listen(<SelectDisabled />, async (user) => {
      await user.tab()
      await user.tab()
    })).toEqual([
      "combobox, Region, The region is set when the project is created., has popup listbox, not expanded, disabled",
      "combobox, Plan, Only owners can change the plan, has popup listbox, not expanded, disabled",
    ])
  })

  it("says a read-only trigger is read only, and still lets the list be read", async () => {
    expect(await listen(<SelectReadOnly />, async (user) => {
      await user.tab()
      await press(user, "{ArrowDown}")
    })).toEqual([
      "combobox, Billing currency, Set by your organization's owner., has popup listbox, not expanded, read only",
      "option, Euro (EUR), selected, position 1, set size 3",
    ])
  })
})
