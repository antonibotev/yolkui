import { DirectionProvider } from "@base-ui/react/direction-provider"
import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { Sparkline } from "@/components/ui/sparkline"
import { expectNoA11yViolations } from "./a11y"

const slot = (name: string) => [...document.querySelectorAll(`[data-slot=sparkline-${name}]`)]

describe("Sparkline", () => {
  it("is one image, named by title", () => {
    render(<Sparkline data={[1, 3, 2]} title="Visitors, up 12%" />)
    expect(screen.getByRole("img", { name: "Visitors, up 12%" })).toBeInTheDocument()
  })

  it("fills the height from the lowest value to the highest", () => {
    render(<Sparkline data={[100, 110, 105]} title="Visitors" />)
    expect(slot("line")[0]).toHaveAttribute("d", "M0 100L50 0L100 50")
  })

  it("draws a flat line through the middle", () => {
    render(<Sparkline data={[4, 4]} title="Visitors" />)
    expect(slot("line")[0]).toHaveAttribute("d", "M0 50L100 50")
  })

  it("leaves a gap at a missing value, and a dot for a value on its own", () => {
    render(<Sparkline data={[0, 10, null, 10, null]} title="Visitors" />)
    expect(slot("line")[0]).toHaveAttribute("d", "M0 100L25 0")
    expect(slot("dot")[0]).toHaveAttribute("d", "M75 0h0")
  })

  it("starts bars at zero, with negative ones below it", () => {
    render(<Sparkline type="bar" data={[10, 5, null, -10]} title="Growth" />)
    expect(slot("bar").map((bar) => (bar as HTMLElement).style.cssText)).toEqual(["bottom: 50%; height: 50%;", "bottom: 50%; height: 25%;", "bottom: 0%; height: 50%;"])
  })

  it.each(["line", "area", "bar"] as const)("draws a %s with no values, and with one", (type) => {
    render(
      <>
        <Sparkline type={type} data={[]} title="Empty" />
        <Sparkline type={type} data={[3]} title="One" />
      </>,
    )
    expect(document.body.innerHTML).not.toMatch(/NaN|Infinity/)
    expect(slot(type === "bar" ? "bar" : "dot")).toHaveLength(1)
  })

  it("runs from the right in a right-to-left page", () => {
    const { container } = render(
      <DirectionProvider direction="rtl">
        <Sparkline data={[1, 2]} title="الزوار" />
      </DirectionProvider>,
    )
    expect(container.querySelector("svg")).toHaveClass("-scale-x-100")
  })

  it("takes a color and a size", () => {
    render(<Sparkline data={[1, 2]} title="Visitors" color="red" className="h-12 w-full" />)
    expect(screen.getByRole("img")).toHaveStyle({ color: "rgb(255, 0, 0)" })
    expect(screen.getByRole("img")).toHaveClass("h-12", "w-full")
    expect(screen.getByRole("img")).not.toHaveClass("h-8")
  })

  it("has no axe violations", async () => {
    const { container } = render(<Sparkline type="area" data={[1, 3, 2]} title="Visitors" />)
    await expectNoA11yViolations(container)
  })
})
