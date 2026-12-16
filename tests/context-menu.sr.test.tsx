import * as React from "react"
import { act, fireEvent } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import ContextMenuDemo from "@/components/examples/context-menu-demo"
import ContextMenuList from "@/components/examples/context-menu-list"
import { settle } from "./patterns/input"
import { listen } from "./screen-reader"

type User = Parameters<Parameters<typeof listen>[1]>[0]

async function press(user: User, ...keys: string[]) {
  for (const key of keys) {
    await user.keyboard(key)
    await act(settle)
  }
}

/** Shift+F10 or the Menu key on the focused element (user-event has no such key). */
async function menuKey() {
  fireEvent.contextMenu(document.activeElement!)
  await act(settle)
  await act(settle)
}

describe("Context Menu, what a screen reader says", () => {
  it("says the first item as soon as the keyboard opens the menu, each with its shortcut and place", async () => {
    const said = await listen(<ContextMenuDemo />, async (user) => {
      await user.tab()
      await menuKey()
      await press(user, "{ArrowDown}", "{ArrowDown}")
    })
    expect(said).toEqual([
      "menuitem, Back, key shortcuts Meta+[, position 1, set size 4",
      "menuitem, Forward, disabled, key shortcuts Meta+], position 2, set size 4",
      "menuitem, Reload, key shortcuts Meta+R, position 3, set size 4",
    ])
  })

  it("says a submenu's row opens a menu, its first item, and the row again on Escape", async () => {
    const said = await listen(<ContextMenuDemo />, async (user) => {
      await user.tab()
      await menuKey()
      await press(user, "{End}", "{ArrowUp}", "{ArrowUp}", "{ArrowUp}", "{ArrowUp}", "{ArrowRight}", "{Escape}")
    })
    expect(said.slice(-3)).toEqual([
      "menuitem, More tools, not expanded, has popup menu, position 4, set size 4",
      "menuitem, Save page as…, key shortcuts Shift+Meta+S, position 1, set size 3",
      "menuitem, More tools, not expanded, has popup menu, position 4, set size 4",
    ])
  })

  it("says whether each checkbox and radio item is checked, counting each group on its own", async () => {
    const said = await listen(<ContextMenuDemo />, async (user) => {
      await user.tab()
      await menuKey()
      await press(user, "{End}", "{ArrowUp}", "{ArrowUp}", "{ArrowUp}", "{ArrowDown}", "{ArrowDown}", "{ArrowDown}")
    })
    expect(said.slice(-4)).toEqual([
      "menuitemcheckbox, Show bookmarks bar, checked, position 1, set size 2",
      "menuitemcheckbox, Show full URLs, not checked, position 2, set size 2",
      "menuitemradio, Ada Lovelace, checked, position 1, set size 2",
      "menuitemradio, Grace Hopper, not checked, position 2, set size 2",
    ])
  })

  it("in a list, opens from the row's button on its first item, and says the button again after Tab", async () => {
    expect(
      await listen(<ContextMenuList />, async (user) => {
        await user.tab()
        await menuKey()
        await press(user, "{ArrowDown}", "{Tab}")
      }),
    ).toEqual([
      "button, Actions for Q3 report.pdf, not disabled, not expanded, has popup menu",
      "menuitem, Rename, key shortcuts F2, position 1, set size 3",
      "menuitem, Duplicate, key shortcuts Meta+D, position 2, set size 3",
      "button, Actions for Q3 report.pdf, not disabled, not expanded, has popup menu",
    ])
  })
})
