import * as React from "react"
import { describe, expect, it } from "vitest"

import SkeletonDemo from "@/components/examples/skeleton-demo"
import SkeletonLoaded from "@/components/examples/skeleton-loaded"
import { readThrough } from "./screen-reader"

describe("Skeleton, what a screen reader says", () => {
  it("says that the region is busy and what is loading, never the blocks", async () => {
    expect(await readThrough(<SkeletonDemo />)).toMatchInlineSnapshot(`
      [
        "busy",
        "Loading profile",
        "end, busy",
      ]
    `)
  })

  it("says the loading text in a status while the blocks show", async () => {
    expect(await readThrough(<SkeletonLoaded />)).toMatchInlineSnapshot(`
      [
        "busy",
        "status",
        "Loading profile",
        "end of status",
        "button, Show the content, not disabled",
        "status",
      ]
    `)
  })
})
