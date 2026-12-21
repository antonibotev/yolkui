import * as React from "react"
import { describe, expect, it } from "vitest"

import SeparatorDemo from "@/components/examples/separator-demo"
import SeparatorVertical from "@/components/examples/separator-vertical"
import SeparatorList from "@/components/examples/separator-list"
import { readThrough } from "./screen-reader"

describe("Separator, what a screen reader says", () => {
  it("says a separator between two blocks of text", async () => {
    expect(await readThrough(<SeparatorDemo />)).toMatchInlineSnapshot(`
      [
        "YolkUI",
        "Components you copy into your project and own.",
        "separator, orientated horizontally, max value 100, min value 0",
        "Built on Base UI and Tailwind CSS v4.",
      ]
    `)
  })

  it("says a vertical separator between links, with its orientation", async () => {
    expect(await readThrough(<SeparatorVertical />)).toMatchInlineSnapshot(`
      [
        "Blog",
        "separator, orientated vertically, max value 100, min value 0",
        "Docs",
        "separator, orientated vertically, max value 100, min value 0",
        "Source",
      ]
    `)
  })

  it("says nothing for the lines between list rows: they only decorate", async () => {
    expect(await readThrough(<SeparatorList />)).toMatchInlineSnapshot(`
      [
        "list",
        "listitem, level 1, position 1, set size 3",
        "Plan",
        "Team",
        "end of listitem, level 1, position 1, set size 3",
        "listitem, level 1, position 2, set size 3",
        "Seats",
        "12 of 20",
        "end of listitem, level 1, position 2, set size 3",
        "listitem, level 1, position 3, set size 3",
        "Renews",
        "March 1, 2027",
        "end of listitem, level 1, position 3, set size 3",
        "end of list",
      ]
    `)
  })
})
