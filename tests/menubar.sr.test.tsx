import * as React from "react"
import { act } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import MenubarCheckbox from "@/components/examples/menubar-checkbox"
import MenubarDemo from "@/components/examples/menubar-demo"
import MenubarRadio from "@/components/examples/menubar-radio"
import { settle } from "./patterns/input"
import { listen } from "./screen-reader"

type User = Parameters<Parameters<typeof listen>[1]>[0]

async function press(user: User, ...keys: string[]) {
  for (const key of keys) {
    await user.keyboard(key)
    await act(settle)
  }
}

async function tab(user: User) {
  await user.tab()
  await act(settle)
}

describe("Menubar, what a screen reader says", () => {
  it("says each menu's name in the bar, that it opens a menu and that it is closed", async () => {
    expect(
      await listen(<MenubarDemo />, async (user) => {
        await tab(user)
        await press(user, "{ArrowRight}", "{ArrowRight}")
      }),
    ).toEqual([
      "menuitem, File, not disabled, not expanded, has popup menu, position 1, set size 3",
      "menuitem, Edit, not disabled, not expanded, has popup menu, position 2, set size 3",
      "menuitem, View, not disabled, not expanded, has popup menu, position 3, set size 3",
    ])
  })

  it("says the first item when Arrow Down opens a menu, with its shortcut, and a disabled item as disabled", async () => {
    const said = await listen(<MenubarDemo />, async (user) => {
      await tab(user)
      await press(user, "{ArrowDown}", "{ArrowDown}", "{ArrowDown}")
    })
    expect(said.slice(1)).toEqual([
      "menuitem, New tab, key shortcuts Meta+T, position 1, set size 5",
      "menuitem, New window, key shortcuts Meta+N, position 2, set size 5",
      "menuitem, New private window, disabled, position 3, set size 5",
    ])
  })

  it("says the name again, collapsed, when Escape closes its menu", async () => {
    const said = await listen(<MenubarDemo />, async (user) => {
      await tab(user)
      await press(user, "{Enter}", "{Escape}")
    })
    expect(said.at(-1)).toBe("menuitem, File, not disabled, not expanded, has popup menu, position 1, set size 3")
  })

  it("says each check item and whether it is checked as the arrows reach it", async () => {
    const said = await listen(<MenubarCheckbox />, async (user) => {
      await tab(user)
      await press(user, "{ArrowDown}", "{ArrowDown}")
    })
    expect(said.slice(1)).toEqual([
      "menuitemcheckbox, Show the bookmarks bar, checked, position 1, set size 2",
      "menuitemcheckbox, Show full addresses, not checked, position 2, set size 2",
    ])
  })

  it("says each radio item and which one is checked", async () => {
    const said = await listen(<MenubarRadio />, async (user) => {
      await tab(user)
      await press(user, "{ArrowDown}", "{ArrowDown}")
    })
    expect(said.slice(1)).toEqual([
      "menuitemradio, Personal, not checked, position 1, set size 3",
      "menuitemradio, Work, checked, position 2, set size 3",
    ])
  })
})
