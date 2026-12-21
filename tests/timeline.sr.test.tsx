import * as React from "react"
import { describe, expect, it } from "vitest"

import TimelineStatus from "@/components/examples/timeline-status"
import TimelineHorizontal from "@/components/examples/timeline-horizontal"
import { readThrough } from "./screen-reader"

describe("Timeline, what a screen reader says", () => {
  it("says the events as a list in order, the status in each title's words", async () => {
    expect(await readThrough(<TimelineStatus />)).toMatchInlineSnapshot(`
      [
        "list, Order status",
        "listitem, level 1, position 1, set size 4",
        "Order placed",
        "time",
        "Monday",
        "end of time",
        "end of listitem, level 1, position 1, set size 4",
        "listitem, level 1, position 2, set size 4",
        "Packed",
        "time",
        "Tuesday",
        "end of time",
        "end of listitem, level 1, position 2, set size 4",
        "listitem, level 1, current step, position 3, set size 4",
        "Shipped, on its way",
        "time",
        "Today",
        "end of time",
        "end of listitem, level 1, current step, position 3, set size 4",
        "listitem, level 1, position 4, set size 4",
        "Delivered",
        "time",
        "Expected Friday",
        "end of time",
        "end of listitem, level 1, position 4, set size 4",
        "end of list, Order status",
      ]
    `)
  })

  it("says a horizontal timeline as the same list", async () => {
    expect(await readThrough(<TimelineHorizontal />)).toMatchInlineSnapshot(`
      [
        "list, Roadmap",
        "listitem, level 1, position 1, set size 4",
        "Research",
        "time",
        "January",
        "end of time",
        "end of listitem, level 1, position 1, set size 4",
        "listitem, level 1, position 2, set size 4",
        "Design",
        "time",
        "February",
        "end of time",
        "end of listitem, level 1, position 2, set size 4",
        "listitem, level 1, current step, position 3, set size 4",
        "Build, in progress",
        "time",
        "March",
        "end of time",
        "end of listitem, level 1, current step, position 3, set size 4",
        "listitem, level 1, position 4, set size 4",
        "Launch",
        "time",
        "April",
        "end of time",
        "end of listitem, level 1, position 4, set size 4",
        "end of list, Roadmap",
      ]
    `)
  })
})
