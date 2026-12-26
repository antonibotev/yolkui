import { act, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import { AreaChart, type AreaChartProps } from "@/components/ui/area-chart"
import { expectNoA11yViolations } from "./a11y"

// What Area Chart shares with Line Chart (the scale, the names, the keyboard, gaps,
// right to left) is in line-chart.test.tsx, which runs every test for both.
const settle = () => act(async () => void (await new Promise((resolve) => setTimeout(resolve, 50))))
const data = [
  { month: "January", desktop: 186, mobile: 80 },
  { month: "February", desktop: 305, mobile: 200 },
  { month: "March", desktop: 237, mobile: 120 },
]

async function draw(props: Partial<AreaChartProps> = {}) {
  const view = render(<AreaChart data={data} index="month" categories={["desktop", "mobile"]} title="Visitors by month" showYAxis showLegend {...props} />)
  await settle()
  const labels = (axis: "y") => [...view.container.querySelectorAll(`.recharts-${axis}Axis-tick-labels .recharts-cartesian-axis-tick-value`)].map((node) => node.textContent)
  const fades = () => [...view.container.querySelectorAll("linearGradient")].map((fill) => [...fill.querySelectorAll("stop")].map((stop) => stop.getAttribute("class")))
  return { ...view, labels, fades }
}

describe("AreaChart", () => {
  it("scales stacked areas to the total of a row", async () => {
    const { labels } = await draw({ type: "stacked" })
    expect(labels("y").at(-1)).toBe("600")
  })

  it("fades a fill to nothing, and keeps a stacked one even from top to bottom", async () => {
    const { fades, unmount } = await draw()
    for (const [top, bottom] of fades()) expect(top).not.toBe(bottom)
    unmount()
    const stacked = await draw({ type: "stacked" })
    for (const [top, bottom] of stacked.fades()) expect(top).toBe(bottom)
  })

  it("shows shares of 100%, with the values in the tooltip", async () => {
    const { labels } = await draw({ type: "percent" })
    expect(labels("y")).toEqual(["0%", "25%", "50%", "75%", "100%"])
    await userEvent.tab()
    await settle()
    expect(screen.getByRole("status")).toHaveTextContent("desktop186")
  })

  it.each(["default", "stacked", "percent"] as const)("has no axe violations when %s", async (type) => {
    const { container } = await draw({ type })
    await expectNoA11yViolations(container)
  })
})
