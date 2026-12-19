import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { Separator } from "@/components/ui/separator"
import SeparatorDemo from "@/components/examples/separator-demo"
import SeparatorList from "@/components/examples/separator-list"
import SeparatorMenu from "@/components/examples/separator-menu"
import SeparatorRtl from "@/components/examples/separator-rtl"
import SeparatorVertical from "@/components/examples/separator-vertical"
import { expectNoA11yViolations } from "./a11y"

describe("Separator", () => {
  it("is a horizontal separator by default", () => {
    render(<Separator />)
    const line = screen.getByRole("separator")
    expect(line).toHaveAttribute("aria-orientation", "horizontal")
    expect(line).toHaveAttribute("data-orientation", "horizontal")
    expect(line).toHaveAttribute("data-slot", "separator")
  })

  it("turns vertical with orientation", () => {
    render(<Separator orientation="vertical" />)
    const line = screen.getByRole("separator")
    expect(line).toHaveAttribute("aria-orientation", "vertical")
    expect(line).toHaveAttribute("data-orientation", "vertical")
  })

  it("draws a 1px line in the border colour, across when horizontal and down the row when vertical", () => {
    const { rerender } = render(<Separator />)
    expect(screen.getByRole("separator")).toHaveClass("bg-border", "shrink-0", "data-[orientation=horizontal]:h-px", "data-[orientation=horizontal]:w-full")
    rerender(<Separator orientation="vertical" />)
    expect(screen.getByRole("separator")).toHaveClass("data-[orientation=vertical]:w-px", "data-[orientation=vertical]:self-stretch")
  })

  it("keeps the line in forced colors", () => {
    render(<Separator />)
    expect(screen.getByRole("separator")).toHaveClass("forced-colors:bg-[CanvasText]")
  })

  it("merges a className over its own", () => {
    render(<Separator className="my-4 bg-input" />)
    const line = screen.getByRole("separator")
    expect(line).toHaveClass("my-4", "bg-input", "shrink-0")
    expect(line).not.toHaveClass("bg-border")
  })

  it("takes a className that is a function of the state", () => {
    render(<Separator orientation="vertical" className={(state) => (state.orientation === "vertical" ? "mx-2" : "my-2")} />)
    expect(screen.getByRole("separator")).toHaveClass("mx-2", "shrink-0")
  })

  it("leaves the accessibility tree with aria-hidden", () => {
    render(<Separator aria-hidden data-testid="line" />)
    expect(screen.queryByRole("separator")).toBeNull()
    expect(screen.getByTestId("line")).toHaveAttribute("data-slot", "separator")
  })

  it("renders another element through render and keeps the role", () => {
    render(<Separator render={<span />} />)
    const line = screen.getByRole("separator")
    expect(line.tagName).toBe("SPAN")
    expect(line).toHaveClass("bg-border")
  })

  it("passes other props to the element", () => {
    render(<Separator id="after-intro" data-testid="line" />)
    expect(screen.getByTestId("line")).toHaveAttribute("id", "after-intro")
  })
})

describe("Separator examples", () => {
  it("the demo has one horizontal separator", () => {
    render(<SeparatorDemo />)
    expect(screen.getAllByRole("separator")).toHaveLength(1)
  })

  it("the vertical example puts a separator between each pair of links", () => {
    render(<SeparatorVertical />)
    const lines = screen.getAllByRole("separator")
    expect(lines).toHaveLength(2)
    for (const line of lines) expect(line).toHaveAttribute("aria-orientation", "vertical")
  })

  it("the blocks example has one separator fewer than blocks", () => {
    render(<SeparatorMenu />)
    expect(screen.getAllByRole("separator")).toHaveLength(2)
  })

  it("the list example hides its lines from a screen reader and keeps a valid list", () => {
    const { container } = render(<SeparatorList />)
    expect(screen.queryByRole("separator")).toBeNull()
    expect(container.querySelectorAll("[data-slot=separator][aria-hidden=true]")).toHaveLength(2)
  })

  it("the right-to-left example is Arabic in an RTL box", () => {
    const { container } = render(<SeparatorRtl />)
    expect(container.firstElementChild).toHaveAttribute("dir", "rtl")
    expect(container.firstElementChild).toHaveAttribute("lang", "ar")
    expect(screen.getAllByRole("separator")).toHaveLength(3)
  })

  it.each([
    ["demo", SeparatorDemo],
    ["vertical", SeparatorVertical],
    ["blocks", SeparatorMenu],
    ["list", SeparatorList],
    ["right to left", SeparatorRtl],
  ])("the %s example has no axe violations", async (_name, Example) => {
    const { container } = render(<Example />)
    await expectNoA11yViolations(container)
  })
})
