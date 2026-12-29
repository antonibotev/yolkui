import { describe, expect, it } from "vitest"

import ScatterChartDemo from "@/components/examples/scatter-chart-demo"
import ScatterChartLegend from "@/components/examples/scatter-chart-legend"
import { listen, readThrough } from "./screen-reader"

describe("Scatter Chart, what a screen reader says", () => {
  it("says the chart by its title", async () => {
    expect(await readThrough(<ScatterChartDemo />)).toContain("application, Rent by size of the flat")
  })

  it("says the legend as a list", async () => {
    expect(await readThrough(<ScatterChartLegend />)).toEqual(expect.arrayContaining(["Center", "Suburb"]))
  })

  it("says the dot and its values as the arrow keys move", async () => {
    const heard = await listen(<ScatterChartDemo />, async (user) => {
      await user.tab()
      await new Promise((resolve) => setTimeout(resolve, 60))
      await user.keyboard("{ArrowRight}")
      await new Promise((resolve) => setTimeout(resolve, 60))
    })
    expect(heard.join("\n")).toMatch(/Elm Drive/)
  })
})
