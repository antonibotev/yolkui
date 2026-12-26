import * as React from "react"
import { DirectionProvider } from "@base-ui/react/direction-provider"
import { act, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import { AreaChart, type AreaChartProps } from "@/components/ui/area-chart"
import { LineChart } from "@/components/ui/line-chart"
import { expectNoA11yViolations } from "./a11y"

const settle = () => act(async () => void (await new Promise((resolve) => setTimeout(resolve, 50))))
const data = [
  { month: "January", desktop: 186, mobile: 80 },
  { month: "February", desktop: 305, mobile: 200 },
  { month: "March", desktop: 237, mobile: 120 },
]

async function draw(Chart: typeof AreaChart | typeof LineChart, props: Partial<AreaChartProps> = {}, wrap: (node: React.ReactNode) => React.ReactNode = (node) => node) {
  const view = render(wrap(<Chart data={data} index="month" categories={["desktop", "mobile"]} title="Visitors by month" showYAxis showLegend {...props} />))
  await settle()
  const { container } = view
  const labels = (axis: "x" | "y") => [...container.querySelectorAll(`.recharts-${axis}Axis-tick-labels .recharts-cartesian-axis-tick-value${axis === "x" ? ", [data-slot=chart-index-labels] text" : ""}`)].map((node) => node.textContent)
  const strokes = () => [...container.querySelectorAll<SVGPathElement>(".recharts-line-curve, .recharts-area-curve")]
  return { ...view, labels, strokes }
}

describe.each([
  ["LineChart", LineChart],
  ["AreaChart", AreaChart],
] as const)("%s", (name, Chart) => {
  it("draws one line for each category, named by title", async () => {
    const { strokes } = await draw(Chart)
    expect(strokes().map((line) => line.getAttribute("stroke"))).toEqual(["var(--color-series-0)", "var(--color-series-1)"])
    expect(screen.getByRole("application", { name: "Visitors by month" })).toBeInTheDocument()
  })

  it("shows the names and leaves the values out until asked", async () => {
    const { labels } = await draw(Chart, { showYAxis: undefined })
    expect(labels("x")).toContain("January")
    expect(labels("y")).toEqual([])
  })

  it.each([
    [12, ["1", "4", "7", "10"]],
    [30, ["1", "11", "21"]],
    // Nothing divides 31, so it takes the smallest step with room.
    [31, ["1", "8", "15", "22"]],
  ])("labels %i points at even steps, never every second", async (count, expected) => {
    const { labels } = await draw(Chart, {
      data: Array.from({ length: count }, (_, i) => ({ month: `${i + 1}`, desktop: i })),
      // As wide as a short date, so they do not all fit.
      indexFormatter: (value) => value.padEnd(count > 12 ? 5 : 3, "."),
    })
    expect(labels("x").map((label) => label?.replaceAll(".", ""))).toEqual(expected)
  })

  it("runs the hover line down to the label, and to the end of the plot where there is none", async () => {
    const { container } = await draw(Chart, { data: Array.from({ length: 12 }, (_, i) => ({ month: `${i + 1}`, desktop: i })), indexFormatter: (value) => value.padEnd(3, ".") })
    const end = () => Number(container.querySelector("[data-slot=chart-hover-line]")!.getAttribute("y2"))
    await userEvent.tab()
    await settle()
    const labeled = end()
    await userEvent.keyboard("{ArrowRight}")
    await settle()
    expect(labeled - end()).toBe(19)
  })

  it("shows a legend only when asked for one, or for the totals", async () => {
    const { unmount } = await draw(Chart, { showLegend: undefined })
    expect(screen.queryByRole("list")).not.toBeInTheDocument()
    unmount()
    await draw(Chart, { showLegend: undefined, showTotals: true })
    expect(screen.getByRole("list")).toHaveTextContent("desktop728mobile400")
  })

  it("starts the value axis at zero and ends it on a round number", async () => {
    const { labels } = await draw(Chart)
    expect(labels("y")).toEqual(["0", "100", "200", "300", "400"])
  })

  it("starts the value axis at minValue", async () => {
    const { labels } = await draw(Chart, { minValue: 100 })
    expect(labels("y")[0]).toBe("100")
  })

  it("leaves a gap at a missing value, and marks a value that has no neighbor with a dot", async () => {
    const { container, strokes } = await draw(Chart, {
      categories: ["desktop"],
      data: [1, 2, null, 4, null, 6, 7].map((desktop, i) => ({ month: `${i}`, desktop })),
    })
    // The line lifts off at each gap: one move for each run of values.
    expect(strokes()[0].getAttribute("d")!.match(/M/g)).toHaveLength(3)
    expect(container.querySelectorAll('circle[r="3"]')).toHaveLength(1)
  })

  it.each([[[]], [[data[0]]]])("draws with %j", async (rows) => {
    await draw(Chart, { data: rows })
    expect(screen.getByRole("list")).toBeInTheDocument()
  })

  it("moves through the points with the arrow keys", async () => {
    const { container } = await draw(Chart, { valueFormatter: (value) => `${value} visits` })
    await userEvent.tab()
    await settle()
    expect(screen.getByRole("status")).toHaveTextContent("January")
    await userEvent.keyboard("{ArrowRight}")
    await settle()
    expect(screen.getByRole("status")).toHaveTextContent("Februarydesktop305 visitsmobile200 visits")
    expect(container.querySelector("[data-slot=chart-hover-line]")).toBeInTheDocument()
    expect(container.querySelectorAll(".recharts-active-dot")).toHaveLength(2)
  })

  it("moves the other way in a right-to-left page", async () => {
    await draw(Chart, {}, (node) => (
      <DirectionProvider direction="rtl">
        <div dir="rtl">{node}</div>
      </DirectionProvider>
    ))
    await userEvent.tab()
    await settle()
    await userEvent.keyboard("{ArrowLeft}")
    await settle()
    expect(screen.getByRole("status")).toHaveTextContent("Februarydesktop305mobile200")
  })

  it("has no axe violations", async () => {
    const { container } = await draw(Chart, { showTotals: true })
    await expectNoA11yViolations(container)
  })
})
