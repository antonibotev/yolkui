// Scroll Area's structure and classes. jsdom has no layout, so nothing overflows
// here and Base UI draws no scrollbar unless keepMounted asks: the scrolling, the
// thumb, the fade and the hover are measured in a browser (owed to
// e2e/scroll-area.spec.ts).
import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import ScrollAreaBoth from "@/components/examples/scroll-area-both"
import ScrollAreaDemo from "@/components/examples/scroll-area-demo"
import ScrollAreaFade from "@/components/examples/scroll-area-fade"
import ScrollAreaHorizontal from "@/components/examples/scroll-area-horizontal"
import ScrollAreaRtl from "@/components/examples/scroll-area-rtl"
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area"
import { expectNoA11yViolations } from "./a11y"

const slot = (container: Element, name: string) => container.querySelector<HTMLElement>(`[data-slot=${name}]`)!
const slots = (container: Element, name: string) => [...container.querySelectorAll<HTMLElement>(`[data-slot=${name}]`)]

describe("ScrollArea", () => {
  it("wraps its content in a native scroll container inside a relative root", () => {
    const { container } = render(
      <ScrollArea className="h-40">
        <p>Long text</p>
      </ScrollArea>,
    )
    const root = slot(container, "scroll-area")
    const viewport = slot(container, "scroll-area-viewport")
    expect(root).toHaveClass("relative", "h-40")
    expect(viewport.parentElement).toBe(root)
    expect(viewport).toHaveTextContent("Long text")
    expect(viewport.style.overflow).toBe("scroll")
    expect(viewport).toHaveClass("size-full", "rounded-[inherit]", "overscroll-contain")
  })

  it("names the scrolling box as a region when it gets a label, and keeps the label off the root", () => {
    const { container } = render(<ScrollArea aria-label="Versions">Text</ScrollArea>)
    const region = screen.getByRole("region", { name: "Versions" })
    expect(region).toBe(slot(container, "scroll-area-viewport"))
    expect(slot(container, "scroll-area")).not.toHaveAttribute("aria-label")
  })

  it("takes its name from another element with aria-labelledby", () => {
    render(
      <>
        <h2 id="changes">Changes</h2>
        <ScrollArea aria-labelledby="changes">Text</ScrollArea>
      </>,
    )
    expect(screen.getByRole("region", { name: "Changes" })).toBeInTheDocument()
  })

  it("adds no role when nothing names it", () => {
    const { container } = render(<ScrollArea>Text</ScrollArea>)
    expect(screen.queryByRole("region")).toBeNull()
    expect(slot(container, "scroll-area-viewport")).toHaveAttribute("role", "presentation")
  })

  it("draws the focus outline inside the box, where it is not clipped", () => {
    const { container } = render(<ScrollArea>Text</ScrollArea>)
    expect(slot(container, "scroll-area-viewport")).toHaveClass("outline-none", "focus-visible:outline-2", "focus-visible:-outline-offset-2", "focus-visible:outline-solid", "focus-visible:outline-ring")
  })

  it("fades the edges only with fade, and never in forced colors", () => {
    const { container, rerender } = render(<ScrollArea>Text</ScrollArea>)
    expect(slot(container, "scroll-area-viewport").className).not.toContain("mask-image")
    rerender(<ScrollArea fade>Text</ScrollArea>)
    const viewport = slot(container, "scroll-area-viewport")
    expect(viewport.className).toContain("[mask-image:linear-gradient(to_bottom,transparent_0,black_min(40px,var(--scroll-area-overflow-y-start,0px))")
    expect(viewport).toHaveClass("[mask-composite:intersect]", "forced-colors:[mask-image:none]")
  })

  it("merges a className, string or function, and passes other props to the root", () => {
    const { container, rerender } = render(<ScrollArea className="h-72 w-48" id="tags" dir="rtl" />)
    expect(slot(container, "scroll-area")).toHaveClass("relative", "h-72", "w-48")
    expect(slot(container, "scroll-area")).toHaveAttribute("id", "tags")
    expect(slot(container, "scroll-area")).toHaveAttribute("dir", "rtl")
    rerender(<ScrollArea className={() => "from-a-function"} />)
    expect(slot(container, "scroll-area")).toHaveClass("relative", "from-a-function")
  })
})

describe("ScrollBar", () => {
  // keepMounted: in jsdom nothing overflows, so Base UI would leave the scrollbar out.
  it("is a 10px lane with a rounded 6px thumb, vertical by default", () => {
    const { container } = render(
      <ScrollArea>
        Text
        <ScrollBar keepMounted />
      </ScrollArea>,
    )
    const bar = slot(container, "scroll-area-scrollbar")
    expect(bar).toHaveAttribute("data-orientation", "vertical")
    expect(bar).toHaveClass("flex", "touch-none", "select-none", "p-0.5", "data-[orientation=vertical]:w-2.5")
    const thumb = slot(container, "scroll-area-thumb")
    expect(thumb.parentElement).toBe(bar)
    expect(thumb).toHaveClass("flex-1", "rounded-full", "bg-foreground/30", "hover:bg-foreground/50", "before:-inset-1", "forced-colors:bg-[CanvasText]")
  })

  it("lies along the bottom with orientation horizontal", () => {
    const { container } = render(
      <ScrollArea>
        Text
        <ScrollBar orientation="horizontal" keepMounted />
      </ScrollArea>,
    )
    const bar = slot(container, "scroll-area-scrollbar")
    expect(bar).toHaveAttribute("data-orientation", "horizontal")
    expect(bar).toHaveClass("data-[orientation=horizontal]:h-2.5", "data-[orientation=horizontal]:flex-col")
  })

  it("stays out of sight until the pointer, a scroll or keyboard focus, by default", () => {
    const { container } = render(
      <ScrollArea>
        Text
        <ScrollBar keepMounted />
      </ScrollArea>,
    )
    expect(slot(container, "scroll-area-viewport")).toHaveClass("peer")
    expect(slot(container, "scroll-area-scrollbar")).toHaveClass(
      "opacity-0",
      "transition-opacity",
      "delay-300",
      "data-hovering:opacity-100",
      "data-scrolling:opacity-100",
      "peer-focus-visible:opacity-100",
      "motion-reduce:transition-none",
      "forced-colors:opacity-100",
    )
  })

  it("stays in view with scrollbars always", () => {
    const { container } = render(
      <ScrollArea scrollbars="always">
        Text
        <ScrollBar keepMounted />
      </ScrollArea>,
    )
    expect(slot(container, "scroll-area-scrollbar")).not.toHaveClass("opacity-0")
  })

  it("leaves the page when there is nothing to scroll", () => {
    const { container } = render(<ScrollArea>Text</ScrollArea>)
    expect(slots(container, "scroll-area-scrollbar")).toHaveLength(0)
  })

  it("merges a className over its own", () => {
    const { container } = render(
      <ScrollArea>
        <ScrollBar keepMounted className="p-1" />
      </ScrollArea>,
    )
    expect(slot(container, "scroll-area-scrollbar")).toHaveClass("p-1", "flex")
    expect(slot(container, "scroll-area-scrollbar")).not.toHaveClass("p-0.5")
  })
})

describe("ScrollArea examples", () => {
  it.each([
    ["demo", ScrollAreaDemo, "Versions"],
    ["horizontal", ScrollAreaHorizontal, "Talks"],
    ["both ways", ScrollAreaBoth, "tokens.ts"],
    ["fade", ScrollAreaFade, "About design systems"],
    ["right to left", ScrollAreaRtl, "الفرق"],
  ])("the %s example names its scrolling box", (_name, Example, label) => {
    render(<Example />)
    expect(screen.getByRole("region", { name: label })).toBeInTheDocument()
  })

  it("the demo lists forty versions with hidden lines between them", () => {
    const { container } = render(<ScrollAreaDemo />)
    expect(screen.getByText("v1.2.0-beta.40")).toBeInTheDocument()
    expect(screen.getByText("v1.2.0-beta.1")).toBeInTheDocument()
    expect(container.querySelectorAll("[data-slot=separator][aria-hidden=true]")).toHaveLength(39)
  })

  it("the horizontal example keeps its row as wide as it needs", () => {
    render(<ScrollAreaHorizontal />)
    expect(screen.getByRole("list")).toHaveClass("flex", "w-max")
    expect(screen.getAllByRole("listitem")).toHaveLength(5)
  })

  it("the fade example turns the fade on", () => {
    const { container } = render(<ScrollAreaFade />)
    expect(slot(container, "scroll-area-viewport").className).toContain("mask-image")
  })

  it("the right-to-left example is Arabic in an RTL box", () => {
    const { container } = render(<ScrollAreaRtl />)
    expect(slot(container, "scroll-area")).toHaveAttribute("dir", "rtl")
    expect(slot(container, "scroll-area")).toHaveAttribute("lang", "ar")
  })

  it.each([
    ["demo", ScrollAreaDemo],
    ["horizontal", ScrollAreaHorizontal],
    ["both ways", ScrollAreaBoth],
    ["fade", ScrollAreaFade],
    ["right to left", ScrollAreaRtl],
  ])("the %s example has no axe violations", async (_name, Example) => {
    const { container } = render(<Example />)
    await expectNoA11yViolations(container)
  })
})
