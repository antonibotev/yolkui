import * as React from "react"
import { act } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import SheetDemo from "@/components/examples/sheet-demo"
import SheetNoCloseButton from "@/components/examples/sheet-no-close-button"
import SheetRtl from "@/components/examples/sheet-rtl"
import SheetScroll from "@/components/examples/sheet-scroll"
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

describe("Sheet, what a screen reader says", () => {
  it("says the trigger opens a dialog, then the sheet's name and description, then the first field", async () => {
    expect(
      await listen(<SheetDemo />, async (user) => {
        await tab(user)
        await press(user, "{Enter}")
      }),
    ).toEqual([
      "button, Edit profile, not disabled, not expanded, has popup dialog",
      "dialog, Edit profile, Change the name and the username people see.",
      "textbox, Name, Maya Chen",
    ])
  })

  it("says each control as Tab goes round inside, the × last, and the trigger again on Escape", async () => {
    const said = await listen(<SheetDemo />, async (user) => {
      await tab(user)
      await press(user, "{Enter}")
      await tab(user, 5)
      await press(user, "{Escape}")
    })
    expect(said.slice(3)).toEqual([
      "textbox, Username, maya.chen",
      "button, Save changes, not disabled",
      "button, Cancel, not disabled",
      "button, Close, not disabled",
      "textbox, Name, Maya Chen",
      "button, Edit profile, not disabled, not expanded, has popup dialog",
    ])
  })

  it("says no Close button where there is no ×, only the footer's two ways out", async () => {
    const said = await listen(<SheetNoCloseButton />, async (user) => {
      await tab(user)
      await press(user, "{Enter}")
      await tab(user, 2)
    })
    expect(said).toEqual([
      "button, Review terms, not disabled, not expanded, has popup dialog",
      "dialog, Terms of service, Read them, then accept or decline to go on.",
      "button, Accept, not disabled",
      "button, Decline, not disabled",
      "button, Accept, not disabled",
    ])
  })

  it("says the × by the name closeLabel gives it", { tags: ["@enhancement"] }, async () => {
    const said = await listen(<SheetRtl />, async (user) => {
      await tab(user)
      await press(user, "{Enter}")
      await tab(user, 5)
    })
    expect(said.at(-1)).toBe("button, إغلاق, not disabled")
  })

  it("says the × last in a sheet that scrolls, though it is drawn at the top", { tags: ["@enhancement"] }, async () => {
    const said = await listen(<SheetScroll />, async (user) => {
      await tab(user)
      await press(user, "{Enter}")
      await tab(user)
    })
    expect(said.slice(1)).toEqual([
      "dialog, Activity, Everything that changed this month.",
      "button, Done, not disabled",
      "button, Close, not disabled",
    ])
  })
})
