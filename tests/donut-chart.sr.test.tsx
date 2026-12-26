import { describe, expect, it } from "vitest"

import DonutChartDemo from "@/components/examples/donut-chart-demo"
import { readThrough } from "./screen-reader"

describe("Donut Chart, what a screen reader says", () => {
  it("says every part with its value and share, though the page shows no list", async () => {
    const lines = await readThrough(<DonutChartDemo />)
    expect(lines).toContain("group, Visitors by device")
    expect(lines.join(" ")).toMatch(/Desktop 3,150 50%.*Mobile 1,970 31%.*Tablet 1,235 19%/)
  })
})
