import { describe, expect, it } from "vitest"

import DatePickerDateRange from "@/components/examples/date-picker-date-range"
import DatePickerDemo from "@/components/examples/date-picker-demo"
import DatePickerStates from "@/components/examples/date-picker-states"
import { listen } from "./screen-reader"

// The virtual reader takes FieldError (role alert) for an assertive live region; real
// readers do not read it again. These tests drop those lines.
const heard = (said: string[]) => said.filter((phrase) => !phrase.startsWith("assertive:"))

describe("Date Picker, what a screen reader says", () => {
  it("says the three parts, then a button named for what it opens and which date", async () => {
    const said = heard(
      await listen(<DatePickerDemo />, async (user) => {
        for (let i = 0; i < 4; i++) await user.tab()
      }),
    )
    expect(said).toEqual([
      "spinbutton, month Start date, Type it, or pick it from the calendar., max value 12, min value 1, current value Empty",
      "spinbutton, day Start date, max value 31, min value 1, current value Empty",
      "spinbutton, year Start date, max value 9999, min value 1, current value Empty",
      "button, Choose a date Start date, not disabled, not expanded, has popup dialog",
    ])
  })

  it("says the calendar's dialog and the day focus lands on when the button opens it", async () => {
    const said = heard(
      await listen(<DatePickerDemo />, async (user) => {
        for (let i = 0; i < 4; i++) await user.tab()
        await user.keyboard("{Enter}")
        await new Promise((resolve) => setTimeout(resolve, 50))
      }),
    )
    expect(said[4]).toBe("dialog, Choose a date")
    expect(said[5]).toMatch(/^button, Today, \w+, \w+ \d+, \d{4}$/)
  })

  it("says a read-only field's button is disabled, and Tab skips a disabled field whole", async () => {
    const said = heard(
      await listen(<DatePickerStates />, async (user) => {
        for (let i = 0; i < 9; i++) await user.tab()
      }),
    )
    expect(said).toHaveLength(8)
    expect(said[3]).toBe("button, Choose a date Invalid, not disabled, not expanded, has popup dialog")
    expect(said[4]).toBe("spinbutton, month Signed on, Set when the contract was signed., read only, max value 12, min value 1, current value 11, November")
    expect(said[7]).toBe("button, Choose a date Signed on, disabled, not expanded, has popup dialog")
  })

  it("says which date each part of a range belongs to, then one button for both", async () => {
    const said = heard(
      await listen(<DatePickerDateRange />, async (user) => {
        for (let i = 0; i < 7; i++) await user.tab()
      }),
    )
    expect(said).toEqual([
      "spinbutton, month, Start date Stay, Check-in, then check-out., max value 12, min value 1, current value 11, November",
      "spinbutton, day, Start date Stay, max value 30, min value 1, current value 02",
      "spinbutton, year, Start date Stay, max value 9999, min value 1, current value 2026",
      "spinbutton, month, End date Stay, max value 12, min value 1, current value 11, November",
      "spinbutton, day, End date Stay, max value 30, min value 1, current value 09",
      "spinbutton, year, End date Stay, max value 9999, min value 1, current value 2026",
      "button, Choose dates Stay, not disabled, not expanded, has popup dialog",
    ])
  })
})
