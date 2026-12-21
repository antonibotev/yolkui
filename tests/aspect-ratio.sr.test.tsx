import * as React from "react"
import { describe, expect, it } from "vitest"

import AspectRatioDemo from "@/components/examples/aspect-ratio-demo"
import AspectRatioContent from "@/components/examples/aspect-ratio-content"
import { readThrough } from "./screen-reader"

describe("Aspect Ratio, what a screen reader says", () => {
  it("says the picture inside by its alt text; the box adds nothing", async () => {
    expect(await readThrough(<AspectRatioDemo />)).toMatchInlineSnapshot(`
      [
        "image, People at a design systems meetup",
      ]
    `)
  })

  it("says other content inside as it stands", async () => {
    expect(await readThrough(<AspectRatioContent />)).toMatchInlineSnapshot(`
      [
        "Video preview",
        "Live",
      ]
    `)
  })
})
