import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { AspectRatio } from "@/components/ui/aspect-ratio"
import AspectRatioContent from "@/components/examples/aspect-ratio-content"
import AspectRatioDemo from "@/components/examples/aspect-ratio-demo"
import AspectRatioGrid from "@/components/examples/aspect-ratio-grid"
import AspectRatioPortrait from "@/components/examples/aspect-ratio-portrait"
import AspectRatioRtl from "@/components/examples/aspect-ratio-rtl"
import AspectRatioSquare from "@/components/examples/aspect-ratio-square"
import { expectNoA11yViolations } from "./a11y"

const box = (container: Element) => container.querySelector<HTMLElement>("[data-slot=aspect-ratio]")!

describe("AspectRatio", () => {
  it("is a div that hands its ratio to the CSS as --ratio", () => {
    const { container } = render(<AspectRatio ratio={16 / 9} />)
    expect(box(container).tagName).toBe("DIV")
    expect(box(container)).toHaveClass("relative", "aspect-(--ratio)")
    expect(Number(box(container).style.getPropertyValue("--ratio"))).toBeCloseTo(16 / 9, 5)
  })

  it("is a square without a ratio", () => {
    const { container } = render(<AspectRatio />)
    expect(box(container).style.getPropertyValue("--ratio")).toBe("1")
  })

  it("keeps the ratio beside a style of your own", () => {
    const { container } = render(<AspectRatio ratio={4 / 3} style={{ maxWidth: 320 }} />)
    expect(box(container).style.maxWidth).toBe("320px")
    expect(Number(box(container).style.getPropertyValue("--ratio"))).toBeCloseTo(4 / 3, 5)
  })

  it("merges a className over its own", () => {
    const { container } = render(<AspectRatio className="overflow-hidden rounded-lg bg-muted" />)
    expect(box(container)).toHaveClass("relative", "aspect-(--ratio)", "overflow-hidden", "rounded-lg", "bg-muted")
  })

  it("renders its children and passes other props", () => {
    render(
      <AspectRatio id="cover" data-testid="box">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/cards/meetup.svg" alt="A meetup" />
      </AspectRatio>,
    )
    expect(screen.getByTestId("box")).toHaveAttribute("id", "cover")
    expect(screen.getByTestId("box")).toContainElement(screen.getByRole("img", { name: "A meetup" }))
  })

  it("has no role of its own", () => {
    const { container } = render(<AspectRatio />)
    expect(box(container)).not.toHaveAttribute("role")
  })
})

describe("AspectRatio examples", () => {
  it.each([
    ["demo", AspectRatioDemo, 16 / 9],
    ["square", AspectRatioSquare, 1],
    ["portrait", AspectRatioPortrait, 9 / 16],
    ["content", AspectRatioContent, 16 / 9],
    ["right to left", AspectRatioRtl, 16 / 9],
  ])("the %s example has the ratio it names", (_name, Example, ratio) => {
    const { container } = render(<Example />)
    expect(Number(box(container).style.getPropertyValue("--ratio"))).toBeCloseTo(ratio, 5)
  })

  it("every picture fills its box and has a text alternative", () => {
    for (const Example of [AspectRatioDemo, AspectRatioSquare, AspectRatioPortrait, AspectRatioGrid, AspectRatioRtl]) {
      const { container, unmount } = render(<Example />)
      for (const image of container.querySelectorAll("img")) {
        expect(image).toHaveClass("size-full", "object-cover")
        expect(image.getAttribute("alt")).toBeTruthy()
        expect(image.parentElement).toHaveAttribute("data-slot", "aspect-ratio")
      }
      unmount()
    }
  })

  it("the grid example has three 4:3 cells in a list", () => {
    const { container } = render(<AspectRatioGrid />)
    const cells = [...container.querySelectorAll<HTMLElement>("li > [data-slot=aspect-ratio]")]
    expect(cells).toHaveLength(3)
    for (const cell of cells) expect(Number(cell.style.getPropertyValue("--ratio"))).toBeCloseTo(4 / 3, 5)
  })

  it("the content example puts a badge on top of the box", () => {
    const { container } = render(<AspectRatioContent />)
    expect(box(container)).toHaveTextContent("Video preview")
    expect(screen.getByText("Live").closest("[data-slot=badge]")).toHaveClass("absolute", "end-2", "top-2")
  })

  it("the right-to-left example is Arabic in an RTL box", () => {
    const { container } = render(<AspectRatioRtl />)
    expect(container.firstElementChild).toHaveAttribute("dir", "rtl")
    expect(container.firstElementChild).toHaveAttribute("lang", "ar")
  })

  it.each([
    ["demo", AspectRatioDemo],
    ["square", AspectRatioSquare],
    ["portrait", AspectRatioPortrait],
    ["grid", AspectRatioGrid],
    ["content", AspectRatioContent],
    ["right to left", AspectRatioRtl],
  ])("the %s example has no axe violations", async (_name, Example) => {
    const { container } = render(<Example />)
    await expectNoA11yViolations(container)
  })
})
