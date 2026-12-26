import { describe, expect, it } from "vitest"

import SparklineTable from "@/components/examples/sparkline-table"
import { readThrough } from "./screen-reader"

describe("Sparkline, what a screen reader says", () => {
  it("says the trend in words, as one image", async () => {
    const lines = await readThrough(<SparklineTable />)
    expect(lines.filter((line) => line.startsWith("image,"))).toEqual([
      "image, /pricing, up 18% in 30 days",
      "image, /docs, up 3% in 30 days",
      "image, /blog, down 41% in 30 days",
      "image, /changelog, no change in 30 days",
    ])
  })
})
