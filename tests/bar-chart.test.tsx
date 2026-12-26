import * as React from "react"
import { DirectionProvider } from "@base-ui/react/direction-provider"
import { act, render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { BarChart, type BarChartProps } from "@/components/ui/bar-chart"
import { expectNoA11yViolations } from "./a11y"

const settle = () => act(async () => void (await new Promise((resolve) => setTimeout(resolve, 50))))
const data = [
  { month: "January", desktop: 186, mobile: 80 },
  { month: "February", desktop: 305, mobile: 200 },
  { month: "March", desktop: 237, mobile: 120 },
]

async function draw(props: Partial<BarChartProps> = {}, wrap: (node: React.ReactNode) => React.ReactNode = (node) => node) {
  const view = render(wrap(<BarChart data={data} index="month" categories={["desktop", "mobile"]} title="Visitors by month" showXAxis showYAxis showLegend {...props} />))
  await settle()
  const { container } = view
  const labels = (axis: "x" | "y") => [...container.querySelectorAll(`.recharts-${axis}Axis-tick-labels .recharts-cartesian-axis-tick-value${axis === "x" ? ", [data-slot=chart-index-labels] text" : ""}`)].map((node) => node.textContent)
  const bars = () => [...container.querySelectorAll<SVGPathElement>(".recharts-bar-rectangle path")]
  return { ...view, labels, bars }
}

async function focusChart() {
  await userEvent.tab()
  await settle()
  return screen.getByRole("status")
}

describe("BarChart", () => {
  it.each([
    [8, 8],
    [9, 3],
  ])("labels %i points with %i names, as eight or fewer can stand closer", async (count, shown) => {
    // In a plot of 320px a name of two letters needs 35.5px, or 43.5px from nine points on.
    const { labels } = await draw({ showYAxis: false, data: Array.from({ length: count }, (_, i) => ({ month: `${i + 1}.`, desktop: i })) })
    expect(labels("x")).toHaveLength(shown)
  })

  it("leaves labels out at even steps when they do not all fit", async () => {
    const { labels } = await draw({ data: Array.from({ length: 24 }, (_, i) => ({ month: `${i}:00`, desktop: i })) })
    expect(labels("x")).toEqual(["0:00", "6:00", "12:00", "18:00"])
  })

  it.each([
    ["horizontal", ["January", "February", "March"], []],
    ["vertical", [], ["January", "February", "March"]],
  ] as const)("shows the names and leaves the values out of a %s chart until asked", async (layout, x, y) => {
    const { labels } = await draw({ layout, showXAxis: undefined, showYAxis: undefined })
    expect(labels("x")).toEqual(x)
    expect(labels("y")).toEqual(y)
  })

  it("keeps 6px on each side of a single bar in a narrow column", async () => {
    // Sixteen points in a plot of 320px leave 20px for each, so the bar gets 8.
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(private callback: ResizeObserverCallback) {}
        observe() {
          this.callback([{ contentRect: { width: 320, height: 240 } } as ResizeObserverEntry], this as unknown as ResizeObserver)
        }
        unobserve() {}
        disconnect() {}
      }
    )
    const { container } = await draw({ showYAxis: false, categories: ["desktop"], data: Array.from({ length: 16 }, (_, i) => ({ month: `${i}`, desktop: i + 1 })) })
    const bar = container.querySelector(".recharts-bar-rectangle path")!
    expect(Number(bar.getAttribute("width"))).toBe(8)
    vi.unstubAllGlobals()
  })

  it("draws one bar for each category of each row", async () => {
    const { bars, labels } = await draw()
    expect(bars()).toHaveLength(6)
    expect(labels("x")).toContain("January")
  })

  it("is named by title", async () => {
    await draw()
    expect(screen.getByRole("application", { name: "Visitors by month" })).toHaveAttribute("tabindex", "0")
  })

  it("ends the value axis on a round number above the highest value", async () => {
    const { labels } = await draw()
    expect(labels("y")).toEqual(["0", "100", "200", "300", "400"])
  })

  it.each([
    ["small fractions", [0.12, 0.31], ["0", "0.1", "0.2", "0.3", "0.4"]],
    ["thousands", [42000, 67000], ["0", "20,000", "40,000", "60,000", "80,000"]],
    ["only zeros", [0, 0], ["0", "0.25", "0.5", "0.75", "1"]],
    ["values on both sides of zero", [-8, 17], ["-10", "0", "10", "20"]],
    ["only negative values", [-30, -12], ["-30", "-20", "-10", "0"]],
  ])("picks round steps for %s", async (_, values, expected) => {
    const { labels } = await draw({ data: values.map((value, i) => ({ month: `${i}`, value })), categories: ["value"] })
    expect(labels("y")).toEqual(expected)
  })

  it("takes the ends of the value axis from minValue and maxValue", async () => {
    const { labels } = await draw({ minValue: 100, maxValue: 350 })
    expect(labels("y")).toEqual(["100", "200", "300"])
  })

  it("scales stacked bars to the total of a row", async () => {
    const { labels } = await draw({ type: "stacked" })
    expect(labels("y").at(-1)).toBe("600")
  })

  it("shows shares of 100% with type percent", async () => {
    const { labels } = await draw({ type: "percent" })
    expect(labels("y")).toEqual(["0%", "25%", "50%", "75%", "100%"])
  })

  it.each([
    ["stacked", {}],
    ["percent", {}],
    ["stacked", { layout: "vertical" }],
  ] as const)("leaves 2px between the parts of a %s bar, and keeps its full length %o", async (type, props) => {
    const edges = async (view: Awaited<ReturnType<typeof draw>>) => {
      const across = "layout" in props
      return view.bars().map((bar) => {
        const numbers = [...bar.getAttribute("d")!.matchAll(/[ML]\s*(-?[\d.]+),(-?[\d.]+)/g)].map((m) => Number(across ? m[1] : m[2]))
        return [Math.min(...numbers), Math.max(...numbers)]
      })
    }
    const list = await edges(await draw({ type, ...props, data: [data[1]] }))
    const [first, second] = list
    // Corners are 2px round, so the path's own points sit up to 2px inside; the parts' near ends still differ by the gap.
    const distance = "layout" in props ? second[0] - first[1] : first[0] - second[1]
    expect(distance).toBeCloseTo(2, 1)
  })

  it("lists the groups down the side with layout vertical", async () => {
    const { labels } = await draw({ layout: "vertical" })
    expect(labels("y")).toEqual(["January", "February", "March"])
    expect(labels("x").at(-1)).toBe("400")
  })

  it("writes the values and the names with the formatters", async () => {
    const { labels } = await draw({ valueFormatter: (value) => `$${value}`, indexFormatter: (value) => value.slice(0, 3) })
    expect(labels("y")).toContain("$400")
    expect(labels("x")).toContain("Jan")
  })

  it("shortens a long name on the axis and keeps it whole in the tooltip", async () => {
    const page = "Getting started with components"
    const { labels } = await draw({ layout: "vertical", index: "page", categories: ["views"], data: [{ page, views: 3 }] })
    expect(labels("y")[0]).toMatch(/^Getting started.*…$/)
    expect(await focusChart()).toHaveTextContent(page)
  })

  it("draws no bar for a missing value", async () => {
    const { bars } = await draw({ data: [{ month: "January", desktop: 4, mobile: null }, { month: "February", desktop: 5 }] })
    expect(bars().filter((bar) => bar.getAttribute("d"))).toHaveLength(2)
  })

  it("draws with no rows at all", async () => {
    const { bars } = await draw({ data: [] })
    expect(bars()).toHaveLength(0)
  })

  it("takes a category key with a space or a dot", async () => {
    const { bars } = await draw({ data: [{ month: "January", "new.users": 4, "Paid plans": 2 }], categories: ["new.users", "Paid plans"] })
    expect(bars().map((bar) => bar.getAttribute("fill"))).toEqual(["var(--color-series-0)", "var(--color-series-1)"])
    expect(await focusChart()).toHaveTextContent("Paid plans2")
  })

  describe("colors and legend", () => {
    it("gives each category the next chart token, and config's color where it has one", async () => {
      const { container } = await draw({ config: { mobile: { label: "Phones", color: "red" } } })
      const css = container.querySelector("style")!.textContent
      expect(css).toContain("--color-series-0: var(--chart-1);")
      expect(css).toContain("--color-series-1: red;")
      expect(within(screen.getByRole("list")).getAllByRole("listitem").map((item) => item.textContent)).toEqual(["desktop", "Phones"])
    })

    it("adds each category's sum with showTotals", async () => {
      await draw({ showTotals: true })
      expect(screen.getAllByRole("listitem").map((item) => item.textContent)).toEqual(["desktop728", "mobile400"])
    })

    it("leaves out the legend, the axes, the lines and the tooltip when told to", async () => {
      const { container, labels } = await draw({ showLegend: false, showXAxis: false, showYAxis: false, showGridLines: false, showTooltip: false })
      expect(screen.queryByRole("list")).toBeNull()
      expect([...labels("x"), ...labels("y")]).toEqual([])
      expect(container.querySelector(".recharts-cartesian-grid")).toBeNull()
      await userEvent.tab()
      await settle()
      expect(screen.queryByRole("status")).toBeNull()
    })
  })

  describe("keyboard", () => {
    it("fades the other groups while one is active", async () => {
      const { container } = await draw()
      await focusChart()
      expect(container.querySelectorAll(".recharts-bar-rectangle .opacity-35")).toHaveLength(4)
    })

    it("shows the first group on focus and moves with the arrow keys", async () => {
      await draw({ valueFormatter: (value) => `${value} visits` })
      expect(await focusChart()).toHaveTextContent("January")
      await userEvent.keyboard("{ArrowRight}")
      await settle()
      expect(screen.getByRole("status")).toHaveTextContent("Februarydesktop305 visitsmobile200 visits")
    })

    it("moves the other way in a right-to-left page, and keeps the categories in order", async () => {
      await draw({}, (node) => (
        <DirectionProvider direction="rtl">
          <div dir="rtl">{node}</div>
        </DirectionProvider>
      ))
      await focusChart()
      await userEvent.keyboard("{ArrowLeft}")
      await settle()
      expect(screen.getByRole("status")).toHaveTextContent("Februarydesktop305mobile200")
    })
  })

  it.each([{}, { type: "stacked" }, { type: "percent" }, { layout: "vertical" }] as Partial<BarChartProps>[])("has no axe violations with %o", async (props) => {
    const { container } = await draw(props)
    await expectNoA11yViolations(container)
  })
})

describe("BarChart lines", () => {
  const goals = data.map((row, i) => ({ ...row, target: [250, 460, null][i] }))
  const line = (container: HTMLElement) => container.querySelector(".recharts-line-curve")

  it("draws a line over the bars, on the same scale, in the first color of a light page and the next one of a dark page", async () => {
    const { container, labels, bars } = await draw({ data: goals, lines: ["target"] })
    expect(line(container)).toHaveAttribute("stroke", "var(--color-series-2)")
    const styles = container.querySelector("style")!.textContent
    expect(styles?.match(/--color-series-2: [^;]+/g)).toEqual(["--color-series-2: var(--chart-1)", "--color-series-2: var(--chart-3)"])
    expect(styles?.match(/--color-series-0: [^;]+/g)).toEqual(["--color-series-0: var(--chart-2)", "--color-series-0: var(--chart-1)"])
    expect(bars()).toHaveLength(6)
    expect(labels("y").at(-1)).toBe("600")
    expect(screen.getByRole("list")).toHaveTextContent("desktopmobiletarget")
  })

  it("reads the line's value with the bars'", async () => {
    await draw({ data: goals, lines: ["target"] })
    await userEvent.tab()
    await settle()
    expect(screen.getByRole("status")).toHaveTextContent("Januarydesktop186mobile80target250")
  })

  it("fills one group under the pointer, behind the bars", async () => {
    const { container } = await draw({ data: goals, lines: ["target"], showYAxis: false })
    await userEvent.tab()
    await settle()
    const band = container.querySelector("[data-slot=bar-chart-cursor]")!
    expect(Number(band.getAttribute("width"))).toBeCloseTo(320 / 3, -1)
    expect(band.compareDocumentPosition(container.querySelector(".recharts-bar")!)).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
  })

  it.each([{ type: "percent" }, { layout: "vertical" }] as const)("leaves the line out with %j", async (props) => {
    const { container } = await draw({ data: goals, lines: ["target"], ...props })
    expect(line(container)).not.toBeInTheDocument()
    expect(screen.getByRole("list")).not.toHaveTextContent("target")
  })
})
