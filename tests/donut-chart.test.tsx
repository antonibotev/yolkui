import { act, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import { DonutChart, type DonutChartProps } from "@/components/ui/donut-chart"
import { expectNoA11yViolations } from "./a11y"

const data = [
  { device: "desktop", visitors: 600 },
  { device: "mobile", visitors: 300 },
  { device: "tablet", visitors: 100 },
]

async function draw(props: Partial<DonutChartProps> = {}) {
  const view = render(<DonutChart data={data} index="device" category="visitors" title="Visitors by device" label="Visitors" showLegend {...props} />)
  await act(async () => void (await new Promise((resolve) => setTimeout(resolve, 50))))
  const center = view.container.querySelector("[data-slot=donut-chart-center]")!
  const parts = () => [...view.container.querySelectorAll("path.recharts-sector")]
  return { ...view, center, parts }
}

describe("DonutChart", () => {
  it("draws one part for each row, with the total in the middle", async () => {
    const { center, parts } = await draw()
    expect(parts().map((part) => part.getAttribute("fill"))).toEqual(["var(--color-series-0)", "var(--color-series-1)", "var(--color-series-2)"])
    expect(center).toHaveTextContent("1,000Visitors")
  })

  it("lists every value and its share as text, under the chart's name", async () => {
    await draw({ config: { desktop: { label: "Desktop" } }, valueFormatter: (value) => `${value} visits` })
    expect(screen.getByRole("group", { name: "Visitors by device" })).toBeInTheDocument()
    expect(screen.getAllByRole("listitem").map((item) => item.textContent)).toEqual(["Desktop 600 visits 60%", "mobile 300 visits 30%", "tablet 100 visits 10%"])
  })

  it("keeps the list for screen readers without the legend", async () => {
    await draw({ showLegend: undefined })
    expect(screen.getByRole("list")).toHaveClass("sr-only")
    expect(screen.getAllByRole("listitem")).toHaveLength(3)
  })

  it.each(["ring", "list"])("shows a part in the middle while the pointer is on it in the %s", async (place) => {
    const { center, parts } = await draw()
    const target = () => (place === "ring" ? parts()[1] : screen.getAllByRole("listitem")[1])
    await userEvent.hover(target())
    expect(center).toHaveTextContent("300mobile")
    expect(parts().map((part) => part.classList.contains("opacity-35"))).toEqual([true, false, true])
    await userEvent.unhover(target())
    expect(center).toHaveTextContent("1,000Visitors")
  })

  // Safari sends no leave for a part that was made again under the pointer.
  it("keeps the same parts on the page while the pointer moves over them", async () => {
    const { center, parts } = await draw()
    const before = parts()
    await userEvent.hover(before[1])
    expect(center).toHaveTextContent("300mobile")
    expect(parts().every((part, i) => part === before[i])).toBe(true)
  })

  // The two large radii in a part's path: the edge of the ring, then the edge of its hole.
  const radii = (part: Element) => [...new Set([...part.getAttribute("d")!.matchAll(/A\s*([\d.]+)/g)].map((arc) => Math.round(Number(arc[1]) * 100) / 100))].filter((r) => r > 10).sort((a, b) => b - a)

  it.each([
    ["is 19.36 thick by itself", undefined, 80.64],
    ["is as thick as thickness says, in pixels", 30, 70],
    ["keeps a hole of half its width", 80, 50],
  ])("the ring %s", async (_, thickness, hole) => {
    const { parts } = await draw({ thickness })
    for (const part of parts()) expect(radii(part)).toEqual([100, hole])
  })

  it("takes a new thickness", async () => {
    const { parts, rerender } = await draw()
    rerender(<DonutChart data={data} index="device" category="visitors" title="Visitors by device" thickness={10} />)
    expect(radii(parts()[0])).toEqual([100, 90])
  })

  it("counts a missing or negative value as zero", async () => {
    const { center } = await draw({ data: [data[0], { device: "mobile", visitors: null }, { device: "tablet", visitors: -5 }] })
    expect(center).toHaveTextContent("600Visitors")
    expect(screen.getAllByRole("listitem")[2]).toHaveTextContent("tablet 0 0%")
  })

  it.each([[[]], [[{ device: "desktop", visitors: 0 }]]])("draws a pale ring with %j", async (rows) => {
    const { center, parts } = await draw({ data: rows })
    expect(center).toHaveTextContent("0Visitors")
    expect(parts().map((part) => part.getAttribute("fill"))).toEqual(["var(--muted)"])
  })

  it("has no axe violations", async () => {
    const { container } = await draw()
    await expectNoA11yViolations(container)
  })
})
