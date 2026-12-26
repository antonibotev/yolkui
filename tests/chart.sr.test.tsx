import { describe, expect, it } from "vitest"

import ChartDemo from "@/components/examples/chart-demo"
import { readThrough } from "./screen-reader"

describe("Chart, what a screen reader says", () => {
  it("says the chart by its title, with the legend's names", async () => {
    const lines = await readThrough(<ChartDemo />)
    expect(lines).toContain("application, City bike and trail bike, six scores out of 100")
    expect(lines).toEqual(expect.arrayContaining(["City bike", "Trail bike"]))
  })
})
