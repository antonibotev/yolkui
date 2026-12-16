import * as React from "react"
import { act } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import DropdownMenuCheckboxes from "@/components/examples/dropdown-menu-checkboxes"
import DropdownMenuDemo from "@/components/examples/dropdown-menu-demo"
import DropdownMenuDisabled from "@/components/examples/dropdown-menu-disabled"
import DropdownMenuLinks from "@/components/examples/dropdown-menu-links"
import { settle } from "./patterns/input"
import { listen } from "./screen-reader"

type User = Parameters<Parameters<typeof listen>[1]>[0]

async function press(user: User, ...keys: string[]) {
  for (const key of keys) {
    await user.keyboard(key)
    await act(settle)
  }
}

async function tabTo(user: User) {
  await user.tab()
  await act(settle)
}

describe("Dropdown Menu, what a screen reader says", () => {
  it("says the trigger opens a menu, then each item with its shortcut and place in the menu", async () => {
    expect(
      await listen(<DropdownMenuDemo />, async (user) => {
        await tabTo(user)
        await press(user, "{Enter}", "{ArrowDown}", "{End}")
      }),
    ).toEqual([
      "button, Options, not disabled, not expanded, has popup menu",
      "menuitem, Rename, key shortcuts F2, position 1, set size 4",
      "menuitem, Duplicate, key shortcuts Meta+D, position 2, set size 4",
      "menuitem, Delete project, key shortcuts Meta+Backspace, position 4, set size 4",
    ])
  })

  it("says a submenu's row opens a menu, the submenu's items by their own count, and the row again on Escape", async () => {
    const said = await listen(<DropdownMenuDemo />, async (user) => {
      await tabTo(user)
      await press(user, "{Enter}", "{ArrowDown}", "{ArrowDown}", "{ArrowRight}", "{ArrowDown}", "{ArrowDown}", "{Escape}")
    })
    expect(said.slice(3)).toEqual([
      "menuitem, Move to, not expanded, has popup menu, position 3, set size 4",
      "menuitem, Inbox, position 1, set size 3",
      "menuitem, Archive, position 2, set size 3",
      "menuitem, Shared (read-only), disabled, position 3, set size 3",
      "menuitem, Move to, not expanded, has popup menu, position 3, set size 4",
    ])
  })

  it("says the trigger again when Escape closes the menu", async () => {
    const said = await listen(<DropdownMenuDemo />, async (user) => {
      await tabTo(user)
      await press(user, "{Enter}", "{Escape}")
    })
    expect(said.at(-1)).toBe("button, Options, not disabled, not expanded, has popup menu")
  })

  it("says whether each checkbox and radio item is checked, counting each group on its own", async () => {
    expect(
      await listen(<DropdownMenuCheckboxes />, async (user) => {
        await tabTo(user)
        await press(user, "{Enter}", "{ArrowDown}", "{ArrowDown}", "{ArrowDown}", "{ArrowDown}")
      }),
    ).toEqual([
      "button, View, not disabled, not expanded, has popup menu",
      "menuitemcheckbox, Status bar, checked, position 1, set size 3",
      "menuitemcheckbox, Activity bar, not checked, position 2, set size 3",
      "menuitemcheckbox, Panel, checked, position 3, set size 3",
      "menuitemradio, Compact, checked, position 1, set size 2",
      "menuitemradio, Comfortable, not checked, position 2, set size 2",
    ])
  })

  it("says a disabled item is disabled, and reaches it with the arrows", async () => {
    const said = await listen(<DropdownMenuDisabled />, async (user) => {
      await tabTo(user)
      await press(user, "{Enter}", "{ArrowDown}")
    })
    expect(said.slice(1)).toEqual(["menuitem, Profile, position 1, set size 3", "menuitem, Team (Business plan), disabled, position 2, set size 3"])
  })

  it("says a link item as a menu item, never as a link", async () => {
    const said = await listen(<DropdownMenuLinks />, async (user) => {
      await tabTo(user)
      await press(user, "{Enter}", "{ArrowDown}")
    })
    expect(said.slice(1)).toEqual(["menuitem, Installation, position 1, set size 3", "menuitem, CLI, position 2, set size 3"])
  })
})
