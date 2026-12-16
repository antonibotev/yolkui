import * as React from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import CalendarDemo from "@/components/examples/calendar-demo"
import CalendarRange from "@/components/examples/calendar-range"
import { listen } from "./screen-reader"

beforeEach(() => {
  vi.useFakeTimers({ now: new Date(2026, 10, 19, 12), toFake: ["Date"] })
})
afterEach(() => {
  vi.useRealTimers()
})

describe("Calendar, what a screen reader says", () => {
  it("says the arrows, then today with its full date and that it is selected", async () => {
    expect(
      await listen(<CalendarDemo />, async (user) => {
        await user.tab()
        await user.tab()
        await user.tab()
      }),
    ).toMatchInlineSnapshot(`
      [
        "button, Go to the Previous Month",
        "button, Go to the Next Month",
        "button, Today, Thursday, November 19, 2026, selected",
      ]
    `)
  })

  it("says each day as the arrows move, and the new month as Page Down turns it", async () => {
    expect(
      await listen(<CalendarDemo />, async (user) => {
        await user.tab()
        await user.tab()
        await user.tab()
        await user.keyboard("{ArrowRight}{ArrowDown}{PageDown}")
      }),
    ).toMatchInlineSnapshot(`
      [
        "button, Go to the Previous Month",
        "button, Go to the Next Month",
        "button, Today, Thursday, November 19, 2026, selected",
        "button, Friday, November 20, 2026",
        "button, Friday, November 27, 2026",
        "button, Sunday, December 27, 2026",
        "polite: December 2026",
      ]
    `)
  })

  it("says the ends of a range and the days between as selected", async () => {
    const spoken = await listen(<CalendarRange />, async (user) => {
      await user.tab()
      await user.tab()
      await user.tab()
      await user.keyboard("{ArrowRight}")
    })
    expect(spoken).toMatchInlineSnapshot(`
      [
        "button, Go to the Previous Month",
        "button, Go to the Next Month",
        "button, Today, Thursday, November 19, 2026, selected",
        "button, Friday, November 20, 2026, selected",
      ]
    `)
  })
})
