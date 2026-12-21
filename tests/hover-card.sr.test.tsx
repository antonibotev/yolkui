import * as React from "react"
import { describe, expect, it } from "vitest"

import HoverCardDemo from "@/components/examples/hover-card-demo"
import HoverCardText from "@/components/examples/hover-card-text"
import { readThrough } from "./screen-reader"

describe("Hover Card, what a screen reader says", () => {
  it("says the link alone: nothing tells of the card", async () => {
    expect(await readThrough(<HoverCardDemo />)).toMatchInlineSnapshot(`
      [
        "link, @ada",
        "@ada",
        "end of link, @ada",
      ]
    `)
  })

  it("says a link in a sentence as a plain link", async () => {
    expect(await readThrough(<HoverCardText />)).toMatchInlineSnapshot(`
      [
        "paragraph",
        "Every component is built on",
        "link, Base UI",
        ", which handles focus and the keyboard.",
        "end of paragraph",
      ]
    `)
  })
})
