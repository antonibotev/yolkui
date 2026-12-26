import { describe, expect, it } from "vitest"

import LineChartDemo from "@/components/examples/line-chart-demo"
import LineChartLegend from "@/components/examples/line-chart-legend"
import { listen, readThrough } from "./screen-reader"

describe("Line Chart, what a screen reader says", () => {
  it("says the heading, then the chart by its title", async () => {
    const lines = await readThrough(<LineChartDemo />)
    expect(lines.indexOf("Visitors")).toBeGreaterThan(-1)
    expect(lines.indexOf("application, Visitors by day and device")).toBeGreaterThan(lines.indexOf("Visitors"))
  })

  it("says the legend as a list, each label with its total", async () => {
    const lines = await readThrough(<LineChartLegend />)
    expect(lines.slice(lines.indexOf("Desktop"), lines.indexOf("Desktop") + 2)).toEqual(["Desktop", expect.stringMatching(/^[\d,]+$/)])
  })

  it("says the point and its values as the arrow keys move", async () => {
    const heard = await listen(<LineChartDemo />, async (user) => {
      await user.tab()
      await new Promise((resolve) => setTimeout(resolve, 60))
      await user.keyboard("{ArrowRight}")
      await new Promise((resolve) => setTimeout(resolve, 60))
    })
    expect(heard.join("\n")).toMatch(/Nov 2/)
  })
})
