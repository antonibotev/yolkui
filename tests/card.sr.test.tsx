import * as React from "react"
import { describe, expect, it } from "vitest"

import CardFooterExample from "@/components/examples/card-footer"
import CardSmall from "@/components/examples/card-small"
import { readThrough } from "./screen-reader"

describe("Card, what a screen reader says", () => {
  it("says no card, only its heading at the page's level, its text and its buttons in order", async () => {
    expect((await readThrough(<CardFooterExample />)).filter((line) => line !== "status")).toMatchInlineSnapshot(`
      [
        "heading, Archive project, level 3",
        "It leaves your list. You can restore it at any time.",
        "button, Cancel, not disabled",
        "button, Archive, not disabled",
      ]
    `)
  })

  it("says what sits in the card as itself: a badge as words, a meter with its value", async () => {
    expect((await readThrough(<CardSmall />)).filter((line) => line !== "status")).toMatchInlineSnapshot(`
      [
        "heading, Storage, level 3",
        "Resets on 1 December",
        "Healthy",
        "paragraph",
        "18.4 GB",
        "of 50 GB",
        "end of paragraph",
        "meter, Storage used, min value 0, max value 50, current value 18.4 GB of 50 GB",
      ]
    `)
  })
})
