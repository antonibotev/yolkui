import * as React from "react"
import { describe, expect, it } from "vitest"

import DateInputDemo from "@/components/examples/date-input-demo"
import DateInputStates from "@/components/examples/date-input-states"
import DateInputTime from "@/components/examples/date-input-time"
import { listen } from "./screen-reader"

// The virtual reader takes FieldError (role alert) for an assertive live region; real
// readers do not read it again. These tests drop those lines.
const heard = (said: string[]) => said.filter((phrase) => !phrase.startsWith("assertive:"))

const tabs = (ui: React.ReactElement, stops: number) =>
  listen(ui, async (user) => {
    for (let i = 0; i < stops; i++) await user.tab()
  }).then(heard)

describe("Date Input, what a screen reader says", () => {
  it("says each part with the field's name, and the description with the first part only", async () => {
    expect(await tabs(<DateInputDemo />, 3)).toEqual([
      "spinbutton, month Start date, Type the date, or step a part with the arrow keys., max value 12, min value 1, current value Empty",
      "spinbutton, day Start date, max value 31, min value 1, current value Empty",
      "spinbutton, year Start date, max value 9999, min value 1, current value Empty",
    ])
  })

  it("says a filled date with its time part by part: the month by name, AM or PM with no range", async () => {
    expect(await tabs(<DateInputTime />, 6)).toEqual([
      "spinbutton, month Departure, max value 12, min value 1, current value 11, November",
      "spinbutton, day Departure, max value 30, min value 1, current value 02",
      "spinbutton, year Departure, max value 9999, min value 1, current value 2026",
      "spinbutton, hour Departure, max value 12, min value 1, current value 02",
      "spinbutton, minute Departure, max value 59, min value 0, current value 30",
      "spinbutton, AM/PM Departure, current value PM",
    ])
  })

  it("moves to the next part once a part fills, and says it", async () => {
    const said = heard(
      await listen(<DateInputDemo />, async (user) => {
        await user.tab()
        await user.keyboard("11")
      }),
    )
    // The reader speaks on focus; a real one also says a focused part's new value as it changes.
    expect(said.at(-1)).toBe("spinbutton, day Start date, max value 30, min value 1, current value Empty")
  })

  it("says invalid and read only, and Tab skips a disabled field", async () => {
    expect(await tabs(<DateInputStates />, 7)).toEqual([
      "spinbutton, month Invalid, invalid, max value 12, min value 1, current value 11, November",
      "spinbutton, day Invalid, invalid, max value 30, min value 1, current value 02",
      "spinbutton, year Invalid, invalid, max value 9999, min value 1, current value 2026",
      "spinbutton, month Signed on, Set when the contract was signed., read only, max value 12, min value 1, current value 11, November",
      "spinbutton, day Signed on, read only, max value 30, min value 1, current value 02",
      "spinbutton, year Signed on, read only, max value 9999, min value 1, current value 2026",
    ])
  })
})
