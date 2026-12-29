import * as React from "react"
import { DirectionProvider } from "@base-ui/react/direction-provider"
import { act, fireEvent, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { ScatterChart, type ScatterChartProps } from "@/components/ui/scatter-chart"
import { expectNoA11yViolations } from "./a11y"

const settle = () => act(async () => void (await new Promise((resolve) => setTimeout(resolve, 50))))
// Not in order along the bottom, and two flats of one size.
const data = [
  { street: "Church Street", size: 83, rent: 2160, area: "Center" },
  { street: "Oak Street", size: 28, rent: 820, area: "Center" },
  { street: "Elm Drive", size: 28, rent: 610, area: "Suburb" },
  { street: "Hill Road", size: 44, rent: 760, area: "Suburb" },
]

async function draw(props: Partial<ScatterChartProps> = {}, wrap: (node: React.ReactNode) => React.ReactNode = (node) => node) {
  const view = render(wrap(<ScatterChart data={data} index="street" x="size" y="rent" xLabel="Size" yLabel="Rent" title="Rent by size" {...props} />))
  await settle()
  const { container } = view
  const dots = () => [...container.querySelectorAll<SVGGElement>("[data-slot=scatter-chart-dot]")]
  const values = () => [...container.querySelectorAll(".recharts-yAxis-tick-labels text")].map((node) => node.textContent)
  const press = async (keys: string) => {
    await userEvent.keyboard(keys)
    await settle()
  }
  return { ...view, dots, values, press }
}
const tooltip = () => screen.queryByRole("status")

describe("ScatterChart", () => {
  it("draws one dot for each row, named by title", async () => {
    const { dots } = await draw()
    expect(dots()).toHaveLength(4)
    expect(screen.getByRole("application", { name: "Rent by size" })).toHaveAttribute("tabindex", "0")
  })

  it("leaves out a row without both numbers", async () => {
    const { dots } = await draw({ data: [...data, { street: "Mill Lane", size: 30, rent: null }, { street: "Lake View", rent: 5 }] })
    expect(dots()).toHaveLength(4)
  })

  it("leaves the browser no title to show as a hint of its own", async () => {
    const { container } = await draw()
    expect([...container.querySelectorAll("title")].filter((title) => title.textContent)).toEqual([])
  })

  it("gives each group a color", async () => {
    const { dots } = await draw({ category: "area" })
    expect(dots().map((dot) => dot.lastElementChild!.getAttribute("fill"))).toEqual(["var(--color-series-0)", "var(--color-series-0)", "var(--color-series-1)", "var(--color-series-1)"])
  })

  it("shows the legend and the values at the side only when asked for", async () => {
    const { values, unmount } = await draw({ category: "area" })
    expect(screen.queryByRole("list")).not.toBeInTheDocument()
    expect(values()).toEqual([])
    unmount()
    const both = await draw({ category: "area", showLegend: true, showYAxis: true, yFormatter: (value) => `€${value}` })
    expect(screen.getByRole("list")).toHaveTextContent("CenterSuburb")
    expect(both.values()).toEqual(["€0", "€1000", "€2000", "€3000"])
  })

  it("starts the scale near the lowest value when all stand far from zero", async () => {
    const { values } = await draw({ showYAxis: true, data: data.map((row, i) => ({ ...row, rent: 1000 + i })) })
    expect(values()[0]).toBe("1,000")
  })

  it("walks the dots from the lowest along the bottom, each of two over one value", async () => {
    const { press } = await draw({ xFormatter: (value) => `${value} m²` })
    await userEvent.tab()
    await settle()
    expect(tooltip()).toHaveTextContent("Elm DriveSize28 m²Rent610")
    await press("{ArrowRight}")
    expect(tooltip()).toHaveTextContent("Oak Street")
    await press("{ArrowRight}")
    expect(tooltip()).toHaveTextContent("Hill Road")
    await press("{ArrowRight}")
    expect(tooltip()).toHaveTextContent("Church Street")
    // The last one stays.
    await press("{ArrowRight}")
    expect(tooltip()).toHaveTextContent("Church Street")
    await press("{ArrowLeft}")
    expect(tooltip()).toHaveTextContent("Hill Road")
  })

  it("hides and shows the tooltip with Enter, and hides it with Escape and on leaving", async () => {
    const { press } = await draw()
    await userEvent.tab()
    await press("{Enter}")
    expect(tooltip()).not.toBeInTheDocument()
    await press("{Enter}")
    expect(tooltip()).toHaveTextContent("Elm Drive")
    await press("{Escape}")
    expect(tooltip()).not.toBeInTheDocument()
    await press("{ArrowRight}")
    expect(tooltip()).toHaveTextContent("Oak Street")
    await userEvent.tab()
    await settle()
    expect(tooltip()).not.toBeInTheDocument()
  })

  it("moves the other way in a right-to-left page", async () => {
    const { press } = await draw({}, (node) => (
      <DirectionProvider direction="rtl">
        <div dir="rtl">{node}</div>
      </DirectionProvider>
    ))
    await userEvent.tab()
    await press("{ArrowLeft}")
    expect(tooltip()).toHaveTextContent("Oak Street")
  })

  it("under the pointer makes the dot hollow, fades the rest and draws a line to each axis", async () => {
    const { container, dots } = await draw({ category: "area" })
    fireEvent.mouseOver(dots()[0])
    await settle()
    expect(tooltip()).toHaveTextContent("Church StreetCenterSize83Rent2,160")
    expect(dots()[0].querySelector("circle[stroke]")).toHaveAttribute("stroke", "var(--color-series-0)")
    expect(dots().slice(1).every((dot) => dot.lastElementChild!.classList.contains("opacity-35"))).toBe(true)
    expect(container.querySelectorAll("[data-slot=chart-hover-line] line")).toHaveLength(2)
    fireEvent.mouseOut(dots()[0])
    await settle()
    expect(tooltip()).not.toBeInTheDocument()
  })

  it("stays still with showTooltip off", async () => {
    const { dots, container } = await draw({ showTooltip: false })
    fireEvent.mouseOver(dots()[0])
    await userEvent.tab()
    await settle()
    expect(tooltip()).not.toBeInTheDocument()
    expect(container.querySelector(".opacity-35")).toBeNull()
  })

  it("runs your own key and focus handlers too", async () => {
    const [onKeyDown, onFocus, onBlur] = [vi.fn(), vi.fn(), vi.fn()]
    const { press } = await draw({ onKeyDown, onFocus, onBlur })
    await userEvent.tab()
    await press("{ArrowRight}")
    await userEvent.tab()
    expect(onFocus).toHaveBeenCalledOnce()
    expect(onKeyDown).toHaveBeenCalled()
    expect(onBlur).toHaveBeenCalledOnce()
  })

  it.each([[[]], [[data[0]]]])("draws with %j", async (rows) => {
    const { container, press } = await draw({ data: rows })
    await userEvent.tab()
    await press("{ArrowRight}")
    expect(container.querySelector("[data-slot=scatter-chart]")).toBeInTheDocument()
    expect(container.innerHTML).not.toContain("NaN")
  })

  it("has no axe violations", async () => {
    const { container } = await draw({ category: "area", showLegend: true, showYAxis: true })
    await expectNoA11yViolations(container)
    await userEvent.tab()
    await settle()
    await expectNoA11yViolations(container)
  })
})
