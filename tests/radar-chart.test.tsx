import * as React from "react"
import { act, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import { RadarChart, type RadarChartProps } from "@/components/ui/radar-chart"
import { expectNoA11yViolations } from "./a11y"

const settle = () => act(async () => void (await new Promise((resolve) => setTimeout(resolve, 50))))
const data = [
  { score: "Speed", city: 88, trail: 54 },
  { score: "Grip", city: 52, trail: 93 },
  { score: "Weight", city: 61, trail: 48 },
  { score: "Comfort", city: 84, trail: 72 },
]

async function draw(props: Partial<RadarChartProps> = {}) {
  const view = render(<RadarChart data={data} index="score" categories={["city", "trail"]} title="Two bikes" {...props} />)
  await settle()
  const { container } = view
  const shapes = () => [...container.querySelectorAll<SVGPathElement>(".recharts-radar-polygon path")]
  const names = () => [...container.querySelectorAll(".recharts-polar-angle-axis-tick text")].map((node) => node.textContent)
  const values = () => [...container.querySelectorAll(".recharts-polar-radius-axis text")].map((node) => node.textContent)
  return { ...view, shapes, names, values }
}

describe("RadarChart", () => {
  it("draws one shape for each category, named by title", async () => {
    const { shapes } = await draw()
    expect(shapes().map((shape) => shape.getAttribute("stroke"))).toEqual(["var(--color-series-0)", "var(--color-series-1)"])
    expect(screen.getByRole("application", { name: "Two bikes" })).toBeInTheDocument()
  })

  it("leaves the browser no title to show as a hint of its own", async () => {
    const { container } = await draw()
    expect([...container.querySelectorAll("title")].filter((title) => title.textContent)).toEqual([])
  })

  it("names every score around the chart, shortened when long", async () => {
    const { names } = await draw({ data: [...data, { score: "Distance on one full charge", city: 1, trail: 2 }] })
    expect(names()).toEqual(["Speed", "Grip", "Weight", "Comfort", "Distance on one ful…"])
  })

  it("fills the shapes, and only draws their lines with filled off", async () => {
    const { shapes, unmount } = await draw()
    expect(shapes()[0]).toHaveAttribute("fill", "var(--color-series-0)")
    unmount()
    const lines = await draw({ filled: false })
    expect(lines.shapes()[0]).toHaveAttribute("fill", "none")
  })

  it("shows the legend and the values only when asked for", async () => {
    const { values, unmount } = await draw({ maxValue: 100 })
    expect(screen.queryByRole("list")).not.toBeInTheDocument()
    expect(values()).toEqual([])
    unmount()
    const both = await draw({ maxValue: 100, showLegend: true, showValues: true, valueFormatter: (value) => `${value} pts` })
    expect(screen.getByRole("list")).toHaveTextContent("citytrail")
    // The center is always 0, so it has no number.
    expect(both.values()).toEqual(["25 pts", "50 pts", "75 pts", "100 pts"])
  })

  it("ends the scale on a round number above the highest value", async () => {
    const { values } = await draw({ showValues: true, data: data.map((row) => ({ ...row, trail: 130 })) })
    expect(values().at(-1)).toBe("150")
  })

  it.each([[[]], [[data[0]]], [[{ score: "Speed", city: null, trail: 5 }, ...data.slice(1)]]])("draws with %j", async (rows) => {
    const { container } = await draw({ data: rows })
    expect(container.querySelector("[data-slot=radar-chart]")).toBeInTheDocument()
    expect(container.innerHTML).not.toContain("NaN")
  })

  it("walks the scores with the arrow keys, with a dot on each shape", async () => {
    const { container } = await draw({ valueFormatter: (value) => `${value} pts` })
    await userEvent.tab()
    await settle()
    expect(screen.getByRole("status")).toHaveTextContent("Speedcity88 ptstrail54 pts")
    await userEvent.keyboard("{ArrowRight}")
    await settle()
    expect(screen.getByRole("status")).toHaveTextContent("Gripcity52 ptstrail93 pts")
    expect(container.querySelectorAll(".recharts-active-dot")).toHaveLength(2)
    expect(container.querySelector("[data-slot=chart-hover-line]")).toBeInTheDocument()
    await userEvent.keyboard("{ArrowLeft}")
    await settle()
    expect(screen.getByRole("status")).toHaveTextContent("Speed")
  })

  it("has no axe violations", async () => {
    const { container } = await draw({ showLegend: true, showValues: true })
    await expectNoA11yViolations(container)
    await userEvent.tab()
    await settle()
    await expectNoA11yViolations(container)
  })
})
