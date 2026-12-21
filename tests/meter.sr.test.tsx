import * as React from "react"
import { describe, expect, it } from "vitest"

import MeterDemo from "@/components/examples/meter-demo"
import MeterFormat from "@/components/examples/meter-format"
import MeterCard from "@/components/examples/meter-card"
import { readThrough } from "./screen-reader"

describe("Meter, what a screen reader says", () => {
  it("says a meter by its label, with its range and its value as a percentage", async () => {
    expect(await readThrough(<MeterDemo />)).toMatchInlineSnapshot(`
      [
        "meter, Storage used, min value 0, max value 100, current value 37%",
        "Storage used",
        "x",
        "end of meter, Storage used, min value 0, max value 100, current value 37%",
      ]
    `)
  })

  it("says the value in the words getAriaValueText gives it", async () => {
    expect(await readThrough(<MeterFormat />)).toMatchInlineSnapshot(`
      [
        "meter, Storage, min value 0, max value 50, current value 18.4 of 50 GB",
        "Storage",
        "x",
        "end of meter, Storage, min value 0, max value 50, current value 18.4 of 50 GB",
      ]
    `)
  })

  it("says a meter in a card by a label that does not show", async () => {
    expect(await readThrough(<MeterCard />)).toMatchInlineSnapshot(`
      [
        "heading, Storage, level 3",
        "Resets on December 1",
        "Healthy",
        "meter, Storage used, min value 0, max value 50, current value 18.4 GB of 50 GB",
        "Storage used",
        "x",
        "end of meter, Storage used, min value 0, max value 50, current value 18.4 GB of 50 GB",
      ]
    `)
  })
})
