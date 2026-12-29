import { describe, expect, it } from "vitest"

import RadarChartDemo from "@/components/examples/radar-chart-demo"
import RadarChartLegend from "@/components/examples/radar-chart-legend"
import { listen, readThrough } from "./screen-reader"

describe("Radar Chart, what a screen reader says", () => {
  it("says the chart by its title", async () => {
    expect(await readThrough(<RadarChartDemo />)).toContain("application, City bike and trail bike, six scores out of 100")
  })

  it("says the legend as a list", async () => {
    expect(await readThrough(<RadarChartLegend />)).toEqual(expect.arrayContaining(["City bike", "Trail bike"]))
  })

  it("says the score and its values as the arrow keys move", async () => {
    const heard = await listen(<RadarChartDemo />, async (user) => {
      await user.tab()
      await new Promise((resolve) => setTimeout(resolve, 60))
      await user.keyboard("{ArrowRight}")
      await new Promise((resolve) => setTimeout(resolve, 60))
    })
    expect(heard.join("\n")).toMatch(/Grip/)
  })
})
