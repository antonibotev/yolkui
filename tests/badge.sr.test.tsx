import * as React from "react"
import { describe, expect, it } from "vitest"

import BadgeLink from "@/components/examples/badge-link"
import BadgeSizes from "@/components/examples/badge-sizes"
import { listen, readThrough } from "./screen-reader"

describe("Badge, what a screen reader says", () => {
  it("says a badge as its words, with no role and no dot", async () => {
    expect((await readThrough(<BadgeSizes />)).filter((line) => line !== "status")).toMatchInlineSnapshot(`
      [
        "Paid",
        "Paid",
        "Paid",
        "Paid",
        "Paid",
        "3",
        "12",
        "99+",
        "2",
      ]
    `)
  })

  it("says a badge made a link as a link, on Tab", async () => {
    expect(
      await listen(<BadgeLink />, async (user) => {
        await user.tab()
        await user.tab()
      }),
    ).toMatchInlineSnapshot(`
      [
        "link, Design",
        "link, Engineering",
      ]
    `)
  })
})
