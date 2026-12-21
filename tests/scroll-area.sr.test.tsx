import * as React from "react"
import { describe, expect, it } from "vitest"

import ScrollAreaDemo from "@/components/examples/scroll-area-demo"
import ScrollAreaHorizontal from "@/components/examples/scroll-area-horizontal"
import { readThrough } from "./screen-reader"

describe("Scroll Area, what a screen reader says", () => {
  it("says a named scroll box as a region, then what is inside", async () => {
    expect(await readThrough(<ScrollAreaDemo />)).toMatchInlineSnapshot(`
      [
        "region, Versions",
        "heading, Versions, level 3",
        "v1.2.0-beta.40",
        "v1.2.0-beta.39",
        "v1.2.0-beta.38",
        "v1.2.0-beta.37",
        "v1.2.0-beta.36",
        "v1.2.0-beta.35",
        "v1.2.0-beta.34",
        "v1.2.0-beta.33",
        "v1.2.0-beta.32",
        "v1.2.0-beta.31",
        "v1.2.0-beta.30",
        "v1.2.0-beta.29",
        "v1.2.0-beta.28",
        "v1.2.0-beta.27",
        "v1.2.0-beta.26",
        "v1.2.0-beta.25",
        "v1.2.0-beta.24",
        "v1.2.0-beta.23",
        "v1.2.0-beta.22",
        "v1.2.0-beta.21",
        "v1.2.0-beta.20",
        "v1.2.0-beta.19",
        "v1.2.0-beta.18",
        "v1.2.0-beta.17",
        "v1.2.0-beta.16",
        "v1.2.0-beta.15",
        "v1.2.0-beta.14",
        "v1.2.0-beta.13",
        "v1.2.0-beta.12",
        "v1.2.0-beta.11",
        "v1.2.0-beta.10",
        "v1.2.0-beta.9",
        "v1.2.0-beta.8",
        "v1.2.0-beta.7",
        "v1.2.0-beta.6",
        "v1.2.0-beta.5",
        "v1.2.0-beta.4",
        "v1.2.0-beta.3",
        "v1.2.0-beta.2",
        "v1.2.0-beta.1",
        "end of region, Versions",
      ]
    `)
  })

  it("says a sideways scroll box by its name too", async () => {
    expect(await readThrough(<ScrollAreaHorizontal />)).toMatchInlineSnapshot(`
      [
        "region, Talks",
        "list",
        "listitem, level 1, position 1, set size 5",
        "Opening talk",
        "Ada Lovelace",
        "end of listitem, level 1, position 1, set size 5",
        "listitem, level 1, position 2, set size 5",
        "Tokens that last",
        "Grace Hopper",
        "end of listitem, level 1, position 2, set size 5",
        "listitem, level 1, position 3, set size 5",
        "Focus, traced",
        "Margaret Hamilton",
        "end of listitem, level 1, position 3, set size 5",
        "listitem, level 1, position 4, set size 5",
        "Small components",
        "Alan Kay",
        "end of listitem, level 1, position 4, set size 5",
        "listitem, level 1, position 5, set size 5",
        "Closing panel",
        "The team",
        "end of listitem, level 1, position 5, set size 5",
        "end of list",
        "end of region, Talks",
      ]
    `)
  })
})
