import * as React from "react"
import { act } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import DrawerDemo from "@/components/examples/drawer-demo"
import DrawerNested from "@/components/examples/drawer-nested"
import DrawerNonModal from "@/components/examples/drawer-non-modal"
import DrawerScroll from "@/components/examples/drawer-scroll"
import DrawerSnapPoints from "@/components/examples/drawer-snap-points"
import DrawerSwipeHandle from "@/components/examples/drawer-swipe-handle"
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

describe("Drawer, what a screen reader says", () => {
  it("says the trigger opens a dialog, then the drawer's name and description", async () => {
    expect(
      await listen(<DrawerDemo />, async (user) => {
        await tab(user)
        await press(user, "{Enter}")
      }),
    ).toEqual([
      "button, Set a goal, not disabled, not expanded, has popup dialog",
      "dialog, Move goal, Set your daily activity goal.",
    ])
  })

  it("says each control as Tab goes round inside, and the trigger again on Escape", async () => {
    const said = await listen(<DrawerDemo />, async (user) => {
      await tab(user)
      await press(user, "{Enter}")
      await tab(user, 5)
      await press(user, "{Escape}")
    })
    expect(said.slice(2)).toEqual([
      "button, Lower the goal by 10, not disabled",
      "button, Raise the goal by 10, not disabled",
      "button, Save, not disabled",
      "button, Cancel, not disabled",
      "button, Lower the goal by 10, not disabled",
      "button, Set a goal, not disabled, not expanded, has popup dialog",
    ])
  })

  it("reads a drawer with a swipe handle as one without: the bar adds no words", { tags: ["@enhancement"] }, async () => {
    const said = await listen(<DrawerSwipeHandle />, async (user) => {
      await tab(user)
      await press(user, "{Enter}")
      await tab(user, 3)
    })
    expect(said).toEqual([
      "button, Share, not disabled, not expanded, has popup dialog",
      "dialog, Share this project, Anyone with the link can view it.",
      "button, Copy link, not disabled",
      "button, Done, not disabled",
      "button, Copy link, not disabled",
    ])
  })

  it("says the button that takes a drawer with snap points to its full height, and its new name when Tab comes back to it", { tags: ["@enhancement"] }, async () => {
    const said = await listen(<DrawerSnapPoints />, async (user) => {
      await tab(user)
      await press(user, "{Enter}")
      await tab(user)
      await press(user, "{Enter}")
      await tab(user)
      await tab(user)
    })
    expect(said.slice(1)).toEqual([
      "dialog, Route to the office, 25 minutes by bike, 4.2 miles.",
      "button, Show every step, not disabled",
      "button, Close, not disabled",
      "button, Show less, not disabled",
    ])
  })

  it("says the scroll box by its name when Tab reaches it", { tags: ["@enhancement"] }, async () => {
    const said = await listen(<DrawerScroll />, async (user) => {
      await tab(user)
      await press(user, "{Enter}")
      await tab(user)
    })
    expect(said.at(-1)).toBe("region, Changes")
  })

  it("says the second drawer's name and description when it opens over the first, and the first one's button again when it closes", async () => {
    const said = await listen(<DrawerNested />, async (user) => {
      await tab(user)
      await press(user, "{Enter}")
      await tab(user)
      await press(user, "{Enter}")
      await press(user, "{Escape}")
    })
    expect(said.slice(2)).toEqual([
      "button, Delete account, not disabled, not expanded, has popup dialog",
      "dialog, Delete your account?, Your projects and files go with it. You cannot undo this.",
      "dialog, Edit profile, Change your name, your photo or your account.",
      "button, Delete account, not disabled, not expanded, has popup dialog",
    ])
  })

  it("says a drawer that leaves the page usable as a dialog too", async () => {
    const said = await listen(<DrawerNonModal />, async (user) => {
      await tab(user)
      await press(user, "{Enter}")
      await tab(user)
    })
    expect(said).toEqual([
      "button, Open the inspector, not disabled, not expanded, has popup dialog",
      "dialog, Inspector, The page behind stays usable. Select something on it to see its details here.",
      "button, Close, not disabled",
    ])
  })
})
