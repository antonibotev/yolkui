import * as React from "react"
import { describe, expect, it } from "vitest"

import NativeSelectDemo from "@/components/examples/native-select-demo"
import NativeSelectDisabled from "@/components/examples/native-select-disabled"
import NativeSelectGroup from "@/components/examples/native-select-group"
import NativeSelectGroups from "@/components/examples/native-select-groups"
import NativeSelectInvalid from "@/components/examples/native-select-invalid"
import { listen, readThrough } from "./screen-reader"

// jsdom's reader says a select's value attribute ("ch"); VoiceOver and NVDA say the
// chosen option's text ("Switzerland"), as the option lines below show it. FieldError is
// an alert the virtual reader repeats on attribute changes, which real readers do not
// (Checkbox's reader test proves its text never changes); those lines are left out.
const heard = (said: string[]) => said.filter((phrase) => !phrase.startsWith("assertive:"))

describe("Native Select, what a screen reader says", () => {
  it("reads the select by its label with its description, then each option and which is selected", async () => {
    const said = await readThrough(<NativeSelectDemo />)
    expect(said[1]).toBe("combobox, Country, ch, Used for tax and invoices., has popup listbox, not expanded")
    expect(said.filter((phrase) => phrase.startsWith("option,"))).toEqual([
      "option, Canada, ca, not selected, position 1, set size 5",
      "option, France, fr, not selected, position 2, set size 5",
      "option, Germany, de, not selected, position 3, set size 5",
      "option, Switzerland, ch, selected, position 4, set size 5",
      "option, United States, us, not selected, position 5, set size 5",
    ])
  })

  it("says an invalid select is invalid and required, with the error as its description", async () => {
    expect(heard(await listen(<NativeSelectInvalid />, (user) => user.tab()))).toEqual([
      "combobox, Plan, Choose a plan to continue., has popup listbox, not expanded, invalid, required",
    ])
  })

  it("says a disabled select is disabled, with the reason in its description", async () => {
    expect((await readThrough(<NativeSelectDisabled />))[1]).toBe(
      "combobox, Region, eu, The region is set when the project is created., has popup listbox, not expanded, disabled",
    )
  })

  it("says nothing chosen yet while the placeholder shows", async () => {
    expect(await listen(<NativeSelectGroups />, (user) => user.tab())).toEqual(["combobox, Timezone, has popup listbox, not expanded"])
  })

  it("names each select in a button group by its own label", async () => {
    expect(
      await listen(<NativeSelectGroup />, async (user) => {
        for (let i = 0; i < 4; i++) await user.tab()
      }),
    ).toEqual([
      "combobox, Currency, EUR, has popup listbox, not expanded",
      "textbox, Amount, placeholder 0.00",
      "combobox, Format, csv, has popup listbox, not expanded",
      "button, Export, not disabled",
    ])
  })
})
