import * as React from "react"
import { describe, expect, it } from "vitest"

import NumberFieldDemo from "@/components/examples/number-field-demo"
import NumberFieldFormat from "@/components/examples/number-field-format"
import NumberFieldStates from "@/components/examples/number-field-states"
import { readThrough } from "./screen-reader"

describe("Number Field, what a screen reader says", () => {
  it("says the field as a number field with its label, value and description, between Decrease and Increase", async () => {
    expect(await readThrough(<NumberFieldDemo />)).toMatchInlineSnapshot(`
      [
        "Guests",
        "group",
        "button, Decrease, 1 control, not disabled",
        "group",
        "Number field, Guests, 2, Up to 8 a table.",
        "end of group",
        "button, Increase, 1 control, not disabled",
        "end of group",
        "paragraph",
        "Up to 8 a table.",
        "end of paragraph",
        "status",
      ]
    `)
  })

  it("says the formatted value, as it shows", async () => {
    expect(await readThrough(<NumberFieldFormat />)).toMatchInlineSnapshot(`
      [
        "status",
        "Price",
        "group",
        "button, Decrease, 1 control, not disabled",
        "group",
        "Number field, Price, $49.00",
        "end of group",
        "button, Increase, 1 control, not disabled",
        "end of group",
        "Discount",
        "group",
        "button, Decrease, 1 control, not disabled",
        "group",
        "Number field, Discount, 15%",
        "end of group",
        "button, Increase, 1 control, not disabled",
        "end of group",
        "Weight",
        "group",
        "button, Decrease, 1 control, not disabled",
        "group",
        "Number field, Weight, 2.5 kg",
        "end of group",
        "button, Increase, 1 control, not disabled",
        "end of group",
      ]
    `)
  })

  it("says a disabled field and its buttons as disabled", async () => {
    expect(await readThrough(<NumberFieldStates />)).toMatchInlineSnapshot(`
      [
        "status",
        "Seats",
        "group",
        "button, Decrease, 1 control, disabled",
        "group",
        "Number field, Seats, 10, Your plan sets the seats., disabled",
        "end of group",
        "button, Increase, 1 control, disabled",
        "end of group",
        "paragraph",
        "Your plan sets the seats.",
        "end of paragraph",
        "Order number",
        "group",
        "button, Decrease, 1 control, disabled",
        "group",
        "Number field, Order number, 4821, Set when the order was placed., read only",
        "end of group",
        "button, Increase, 1 control, disabled",
        "end of group",
        "paragraph",
        "Set when the order was placed.",
        "end of paragraph",
        "Guests",
        "group",
        "button, Decrease, 1 control, not disabled",
        "group",
        "Number field, Guests, 12, A table seats 8 at most., invalid",
        "end of group",
        "button, Increase, 1 control, disabled",
        "end of group",
        "alert",
        "A table seats 8 at most.",
        "end of alert",
      ]
    `)
  })
})
