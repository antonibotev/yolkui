import * as React from "react"
import { act, render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { Bar, BarChart, Pie, PieChart, XAxis } from "recharts"
import { afterEach, describe, expect, it, vi } from "vitest"

import { type ChartConfig, ChartContainer, ChartLegend, ChartLegendContent, ChartStyle, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { examples } from "@/components/examples"
import { expectNoA11yViolations } from "./a11y"

const slot = (container: Element, name: string) => container.querySelector<HTMLElement>(`[data-slot=${name}]`)!
const settle = () => act(async () => void (await new Promise((resolve) => setTimeout(resolve, 50))))

const data = [
  { month: "January", desktop: 186, mobile: 80 },
  { month: "February", desktop: 305, mobile: 200 },
  { month: "March", desktop: 1237, mobile: 120 },
]
const config = {
  desktop: { label: "Desktop", color: "var(--chart-1)" },
  mobile: { label: "Mobile", theme: { light: "#2563eb", dark: "#60a5fa" } },
} satisfies ChartConfig

function Bars({ title = "Visitors by month", tooltip, legend = true, ...props }: { title?: string; tooltip?: React.ComponentProps<typeof ChartTooltipContent>; legend?: boolean } & Partial<React.ComponentProps<typeof ChartContainer>>) {
  return (
    <ChartContainer config={config} {...props}>
      <BarChart accessibilityLayer data={data} title={title}>
        <XAxis dataKey="month" />
        <ChartTooltip content={<ChartTooltipContent {...tooltip} />} />
        {legend ? <ChartLegend content={<ChartLegendContent />} /> : null}
        <Bar dataKey="desktop" fill="var(--color-desktop)" isAnimationActive={false} />
        <Bar dataKey="mobile" fill="var(--color-mobile)" isAnimationActive={false} />
      </BarChart>
    </ChartContainer>
  )
}

afterEach(() => vi.restoreAllMocks())

describe("Chart", () => {
  // Next.js with cacheComponents stops the build on what Recharts does as it renders,
  // unless a Suspense of our own is around it.
  it("waits for its chart inside its own box", async () => {
    const never = new Promise<never>(() => {})
    const Waiting = () => React.use(never)
    const { container } = render(
      <React.Suspense fallback="the page waits">
        <ChartContainer config={config}>
          <Waiting />
        </ChartContainer>
      </React.Suspense>,
    )
    await settle()
    expect(slot(container, "chart")).toBeInTheDocument()
    expect(container).not.toHaveTextContent("the page waits")
  })

  describe("ChartContainer", () => {
    it("is a 16:9 box with shadcn's data-slot that takes a className and other props", () => {
      const { container } = render(<Bars className="min-h-52" aria-describedby="note" />)
      expect(slot(container, "chart")).toHaveClass("flex", "aspect-video", "justify-center", "text-caption", "min-h-52")
      expect(slot(container, "chart")).toHaveAttribute("aria-describedby", "note")
    })

    it("names itself in data-chart from id, or from an id of its own", () => {
      const { container } = render(
        <>
          <Bars id="visitors" />
          <Bars />
        </>,
      )
      const [named, generated] = [...container.querySelectorAll("[data-slot=chart]")]
      expect(named).toHaveAttribute("data-chart", "chart-visitors")
      expect(generated.getAttribute("data-chart")).toMatch(/^chart-\w+$/)
      expect(generated.getAttribute("data-chart")).not.toBe("chart-visitors")
    })

    it("draws the Recharts chart inside it", async () => {
      const { container } = render(<Bars />)
      await settle()
      expect(container.querySelectorAll(".recharts-bar-rectangle")).toHaveLength(6)
      expect(screen.getAllByText("January").length).toBeGreaterThan(0)
    })

    it("paints the axes, the grid and the hover cursor from the theme", async () => {
      const { container } = render(<Bars />)
      await settle()
      // The class the rule aims at is the one Recharts writes on an axis label.
      expect(container.querySelector(".recharts-cartesian-axis-tick-value")).toHaveTextContent("January")
      expect(slot(container, "chart")).toHaveClass(
        "[&_.recharts-cartesian-axis-tick-value[fill='#666']]:fill-muted-foreground!",
        "[&_.recharts-cartesian-grid_line[stroke='#ccc']]:stroke-border",
        "[&_.recharts-rectangle.recharts-tooltip-cursor]:fill-muted",
      )
    })

    it("shows the keyboard's focus as an outline on the chart, and none after a click on a bar", () => {
      const { container } = render(<Bars />)
      expect(slot(container, "chart")).toHaveClass(
        "[&_.recharts-surface]:outline-none",
        "[&_.recharts-layer]:outline-none",
        "[&_.recharts-surface:focus-visible]:outline-2",
        "[&_.recharts-surface:focus-visible]:outline-solid",
        "[&_.recharts-surface:focus-visible]:outline-ring",
      )
    })

    it("shows focus on a part of the chart that is a Tab stop of its own, as a pie is", async () => {
      const { container } = render(
        <ChartContainer config={{}}>
          <PieChart title="Visitors by browser">
            <Pie data={[{ browser: "chrome", visitors: 275 }]} dataKey="visitors" nameKey="browser" isAnimationActive={false} />
          </PieChart>
        </ChartContainer>,
      )
      await settle()
      expect(container.querySelector("g.recharts-pie.recharts-layer")).toHaveAttribute("tabindex", "0")
      expect(slot(container, "chart")).toHaveClass("[&_.recharts-layer:focus-visible]:outline-2", "[&_.recharts-layer:focus-visible]:outline-solid", "[&_.recharts-layer:focus-visible]:outline-ring")
    })
  })

  describe("colors", () => {
    it("gives each series its color as --color-<key>, scoped to this chart", () => {
      const { container } = render(<Bars id="visitors" />)
      const css = container.querySelector("style")!.textContent!
      expect(css).toContain("[data-chart=chart-visitors] {\n  --color-desktop: var(--chart-1);\n  --color-mobile: #2563eb;\n}")
    })

    it("sets a mode's own color under .dark and under data-mode=dark", () => {
      const { container } = render(<Bars id="visitors" />)
      const css = container.querySelector("style")!.textContent!
      expect(css).toContain('.dark [data-chart=chart-visitors], [data-mode="dark"] [data-chart=chart-visitors] {\n  --color-desktop: var(--chart-1);\n  --color-mobile: #60a5fa;\n}')
    })

    it("writes no style element when the config names no color", () => {
      const { container } = render(<ChartStyle id="chart-x" config={{ visitors: { label: "Visitors" } }} />)
      expect(container.querySelector("style")).toBeNull()
    })
  })

  describe("the name", () => {
    it("takes its name from title on the Recharts chart", async () => {
      render(<Bars />)
      await settle()
      const chart = screen.getByRole("application", { name: "Visitors by month" })
      expect(chart).toHaveAttribute("tabindex", "0")
    })

    it("warns in development when the chart has no name, and not when it has one", async () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
      const named = render(<Bars />)
      await settle()
      expect(warn).not.toHaveBeenCalled()
      named.unmount()
      render(<Bars title="" />)
      await settle()
      expect(warn).toHaveBeenCalledWith(expect.stringContaining("ChartContainer: give the chart a name"))
    })
  })

  describe("ChartTooltipContent", () => {
    const open = async (props?: React.ComponentProps<typeof ChartTooltipContent>) => {
      const user = userEvent.setup()
      const view = render(<Bars tooltip={props} legend={false} />)
      await settle()
      // Focus lands on the first point and shows its tooltip.
      await user.tab()
      await settle()
      return { ...view, user, tooltip: slot(view.container, "chart-tooltip-content") }
    }

    it("shows the point's label, then each series with its name from the config and its value", async () => {
      const { tooltip } = await open()
      expect(tooltip).toBeInTheDocument()
      expect(within(tooltip).getByText("January")).toHaveClass("font-medium")
      expect(within(tooltip).getByText("Desktop")).toHaveClass("text-muted-foreground")
      expect(within(tooltip).getByText("Mobile")).toBeInTheDocument()
      expect(within(tooltip).getByText("186")).toHaveClass("font-medium", "tabular-nums")
    })

    it("moves to the next point on ArrowRight and back on ArrowLeft", async () => {
      const { user, container } = await open()
      await user.keyboard("{ArrowRight}")
      await settle()
      expect(within(slot(container, "chart-tooltip-content")).getByText("February")).toBeInTheDocument()
      await user.keyboard("{ArrowLeft}")
      await settle()
      expect(within(slot(container, "chart-tooltip-content")).getByText("January")).toBeInTheDocument()
    })

    it("hides the tooltip on Enter and shows it again", async () => {
      const { user, container } = await open()
      await user.keyboard("{Enter}")
      await settle()
      expect(slot(container, "chart-tooltip-content")).toBeNull()
      await user.keyboard("{Enter}")
      await settle()
      expect(slot(container, "chart-tooltip-content")).toBeInTheDocument()
    })

    it("writes a large value with separators", async () => {
      const { user, container } = await open()
      await user.keyboard("{ArrowRight}{ArrowRight}")
      await settle()
      expect(within(slot(container, "chart-tooltip-content")).getByText((1237).toLocaleString())).toBeInTheDocument()
    })

    it("is a live region on the popover's surface, so the walk through the points is heard", async () => {
      const { tooltip } = await open()
      expect(tooltip).toHaveAttribute("role", "status")
      expect(tooltip).toHaveAttribute("aria-live", "assertive")
      expect(tooltip).toHaveClass("rounded-lg", "bg-popover", "text-popover-foreground", "ring-1", "ring-hairline", "shadow-(--popover-shadow)", "forced-colors:border")
    })

    it("marks each series with a square in its color by default", async () => {
      const { tooltip } = await open()
      const marks = [...tooltip.querySelectorAll<HTMLElement>("[data-slot=chart-tooltip-indicator]")]
      expect(marks).toHaveLength(2)
      expect(marks[0]).toHaveClass("size-2", "rounded-xs")
      expect(marks[0].style.getPropertyValue("--color-bg")).toBe("var(--color-desktop)")
    })

    it("draws a bar with indicator line, a dashed line with dashed, and nothing with hideIndicator", async () => {
      const line = await open({ indicator: "line" })
      expect(line.tooltip.querySelector("[data-slot=chart-tooltip-indicator]")).toHaveClass("w-1")
      line.unmount()
      const dashed = await open({ indicator: "dashed" })
      expect(dashed.tooltip.querySelector("[data-slot=chart-tooltip-indicator]")).toHaveClass("border-dashed", "bg-transparent")
      dashed.unmount()
      const none = await open({ hideIndicator: true })
      expect(none.tooltip.querySelector("[data-slot=chart-tooltip-indicator]")).toBeNull()
    })

    it("leaves the label out with hideLabel and rewrites it with labelFormatter", async () => {
      const hidden = await open({ hideLabel: true })
      expect(within(hidden.tooltip).queryByText("January")).toBeNull()
      hidden.unmount()
      const written = await open({ labelFormatter: (label) => `${label} 2026` })
      expect(within(written.tooltip).getByText("January 2026")).toBeInTheDocument()
    })

    it("draws each row with your formatter", async () => {
      const { tooltip } = await open({ formatter: (value, name) => <span>{`${name}: ${value} visits`}</span> })
      expect(within(tooltip).getByText("desktop: 186 visits")).toBeInTheDocument()
      expect(tooltip.querySelector("[data-slot=chart-tooltip-indicator]")).toBeNull()
    })

    it("takes a className", async () => {
      const { tooltip } = await open({ className: "min-w-48" })
      expect(tooltip).toHaveClass("min-w-48")
      expect(tooltip).not.toHaveClass("min-w-32")
    })

    it("draws nothing until a point is active, and throws outside a ChartContainer", () => {
      const { container } = render(<Bars legend={false} />)
      expect(slot(container, "chart-tooltip-content")).toBeNull()
      vi.spyOn(console, "error").mockImplementation(() => {})
      expect(() => render(<ChartTooltipContent active payload={[]} />)).toThrow("useChart must be used within a <ChartContainer />")
    })
  })

  describe("ChartLegendContent", () => {
    it("lists each series with a square in its color and its label from the config", async () => {
      const { container } = render(<Bars />)
      await settle()
      const legend = slot(container, "chart-legend-content")
      expect(within(legend).getByText("Desktop")).toBeInTheDocument()
      expect(within(legend).getByText("Mobile")).toBeInTheDocument()
      const squares = legend.querySelectorAll<HTMLElement>("div.size-2")
      expect(squares).toHaveLength(2)
      expect(squares[0].style.backgroundColor).toBe("var(--color-desktop)")
      expect(legend).toHaveClass("pt-3", "flex-wrap", "justify-center")
    })

    it("shows the config's icon in place of the square, unless hideIcon", async () => {
      const Icon = () => <svg data-testid="icon" />
      const withIcons = { desktop: { label: "Desktop", color: "var(--chart-1)", icon: Icon } } satisfies ChartConfig
      const Chart = ({ hideIcon }: { hideIcon?: boolean }) => (
        <ChartContainer config={withIcons}>
          <BarChart data={data} title="Visitors">
            <ChartLegend content={<ChartLegendContent hideIcon={hideIcon} />} />
            <Bar dataKey="desktop" fill="var(--color-desktop)" isAnimationActive={false} />
          </BarChart>
        </ChartContainer>
      )
      const first = render(<Chart />)
      await settle()
      expect(within(slot(first.container, "chart-legend-content")).getByTestId("icon")).toBeInTheDocument()
      first.unmount()
      const second = render(<Chart hideIcon />)
      await settle()
      expect(within(slot(second.container, "chart-legend-content")).queryByTestId("icon")).toBeNull()
      expect(slot(second.container, "chart-legend-content").querySelector("div.size-2")).toBeInTheDocument()
    })

    it("names a pie's slices through nameKey", async () => {
      const slices = [
        { browser: "chrome", visitors: 275, fill: "var(--color-chrome)" },
        { browser: "safari", visitors: 200, fill: "var(--color-safari)" },
      ]
      const pie = { chrome: { label: "Chrome", color: "var(--chart-1)" }, safari: { label: "Safari", color: "var(--chart-2)" } } satisfies ChartConfig
      const { container } = render(
        <ChartContainer config={pie}>
          <PieChart title="Visitors by browser">
            <Pie data={slices} dataKey="visitors" nameKey="browser" isAnimationActive={false} />
            <ChartLegend content={<ChartLegendContent nameKey="browser" />} />
          </PieChart>
        </ChartContainer>,
      )
      await settle()
      const legend = slot(container, "chart-legend-content")
      expect(within(legend).getByText("Chrome")).toBeInTheDocument()
      expect(within(legend).getByText("Safari")).toBeInTheDocument()
    })
  })

  describe("examples", () => {
    const own = Object.entries(examples).filter(([name]) => name.startsWith("chart-"))

    it("has an example for every case on its docs page", () => {
      expect(own.map(([name]) => name).sort()).toEqual(["demo", "rtl", "scatter", "tooltip"].map((name) => `chart-${name}`))
    })

    it.each(own)("%s draws a named chart with no axe violations and no warning", async (_name, Example) => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
      const { container } = render(<Example />)
      await settle()
      expect(screen.getByRole("application")).toHaveAccessibleName()
      expect(warn).not.toHaveBeenCalled()
      await expectNoA11yViolations(container)
    })
  })
})
