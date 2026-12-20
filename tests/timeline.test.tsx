import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { Timeline, TimelineConnector, TimelineDescription, TimelineItem, TimelineMarker, TimelineTime, TimelineTitle } from "@/components/ui/timeline"
import { examples } from "@/components/examples"
import { expectNoA11yViolations } from "./a11y"

const slot = (container: Element, name: string) => container.querySelector<HTMLElement>(`[data-slot=${name}]`)!
const slots = (container: Element, name: string) => [...container.querySelectorAll<HTMLElement>(`[data-slot=${name}]`)]

function Order(props: Partial<React.ComponentProps<typeof Timeline>>) {
  return (
    <Timeline aria-label="Order status" {...props}>
      <TimelineItem status="complete">
        <TimelineMarker />
        <TimelineConnector />
        <TimelineTitle>Order placed</TimelineTitle>
        <TimelineTime dateTime="2026-11-09">Monday</TimelineTime>
        <TimelineDescription>
          Paid with a card. <a href="#receipt">Receipt</a>
        </TimelineDescription>
      </TimelineItem>
      <TimelineItem status="current">
        <TimelineMarker />
        <TimelineConnector />
        <TimelineTitle>Shipped</TimelineTitle>
      </TimelineItem>
      <TimelineItem status="upcoming">
        <TimelineMarker />
        <TimelineConnector />
        <TimelineTitle>Delivered</TimelineTitle>
      </TimelineItem>
    </Timeline>
  )
}

describe("Timeline", () => {
  it("is a named ordered list with one item per event", () => {
    render(<Order />)
    const list = screen.getByRole("list", { name: "Order status" })
    expect(list.tagName).toBe("OL")
    expect(list).toHaveAttribute("data-slot", "timeline")
    expect(screen.getAllByRole("listitem")).toHaveLength(3)
    expect(screen.getAllByRole("listitem")[0].tagName).toBe("LI")
  })

  it("gives every part its data-slot and merges a className", () => {
    const { container } = render(
      <Timeline aria-label="x" className="a">
        <TimelineItem className="b">
          <TimelineMarker className="c" />
          <TimelineConnector className="d" />
          <TimelineTitle className="e">t</TimelineTitle>
          <TimelineTime className="f">now</TimelineTime>
          <TimelineDescription className="g">d</TimelineDescription>
        </TimelineItem>
      </Timeline>,
    )
    const pairs = { timeline: "a", "timeline-item": "b", "timeline-marker": "c", "timeline-connector": "d", "timeline-title": "e", "timeline-time": "f", "timeline-description": "g" }
    for (const [name, className] of Object.entries(pairs)) expect(slot(container, name), name).toHaveClass(className)
  })

  it("holds nothing that takes focus but what you put in an event", () => {
    const { container } = render(<Order />)
    const focusable = [...container.querySelectorAll("a[href], button, [tabindex]")]
    expect(focusable).toHaveLength(1)
    expect(focusable[0]).toHaveTextContent("Receipt")
  })

  it("hides the marker and the line from a screen reader", () => {
    const { container } = render(<Order />)
    for (const part of [...slots(container, "timeline-marker"), ...slots(container, "timeline-connector")]) expect(part).toHaveAttribute("aria-hidden", "true")
  })

  it("draws no line after the last event", () => {
    const { container } = render(<Order />)
    expect(slot(container, "timeline-connector")).toHaveClass("group-last/timeline-item:hidden")
    expect(slot(container, "timeline-item")).toHaveClass("pb-6", "last:pb-0")
  })

  it("says each event's status in data-status, and marks the current step for a screen reader", () => {
    render(<Order />)
    const [placed, shipped, delivered] = screen.getAllByRole("listitem")
    expect(placed).toHaveAttribute("data-status", "complete")
    expect(shipped).toHaveAttribute("data-status", "current")
    expect(shipped).toHaveAttribute("aria-current", "step")
    expect(delivered).toHaveAttribute("data-status", "upcoming")
    expect(placed).not.toHaveAttribute("aria-current")
  })

  it("has no status unless you give one", () => {
    render(
      <Timeline aria-label="x">
        <TimelineItem>
          <TimelineTitle>t</TimelineTitle>
        </TimelineItem>
      </Timeline>,
    )
    expect(screen.getByRole("listitem")).not.toHaveAttribute("data-status")
  })

  it("draws a dot by default: filled when complete, ringed when current, hollow when upcoming", () => {
    const { container } = render(<Order />)
    expect(slot(container, "timeline-dot")).toHaveClass(
      "size-2",
      "rounded-full",
      "bg-muted-foreground",
      "group-data-[status=complete]/timeline-item:bg-foreground",
      "group-data-[status=current]/timeline-item:ring-4",
      "group-data-[status=upcoming]/timeline-item:border-input",
      "group-data-[status=upcoming]/timeline-item:bg-background",
      "forced-colors:bg-[CanvasText]",
    )
  })

  it("draws your icon in a filled circle in place of the dot", () => {
    const { container } = render(
      <Timeline aria-label="x">
        <TimelineItem>
          <TimelineMarker>
            <svg data-testid="icon" />
          </TimelineMarker>
        </TimelineItem>
      </Timeline>,
    )
    expect(slot(container, "timeline-dot")).toBeNull()
    expect(slot(container, "timeline-marker")).toHaveClass("bg-muted", "rounded-full", "[&_svg]:size-3", "[&_svg]:[stroke-width:3]")
    expect(screen.getByTestId("icon")).toBeInTheDocument()
  })

  it("sizes the marker from --timeline-marker, 20px unless you change it", () => {
    const { container } = render(<Order className="[--timeline-marker:--spacing(6)]" />)
    expect(slot(container, "timeline")).toHaveClass("[--timeline-marker:--spacing(6)]")
    expect(slot(container, "timeline")).not.toHaveClass("[--timeline-marker:--spacing(5)]")
    expect(slot(container, "timeline-marker")).toHaveClass("size-(--timeline-marker)")
  })

  it("writes the time as a time element with the machine's date", () => {
    render(<Order />)
    const time = screen.getByText("Monday")
    expect(time.tagName).toBe("TIME")
    expect(time).toHaveAttribute("datetime", "2026-11-09")
  })

  it("renders the title as a heading when you ask", () => {
    render(
      <Timeline aria-label="x">
        <TimelineItem>
          <TimelineTitle render={<h3 />}>Version 2.4</TimelineTitle>
        </TimelineItem>
      </Timeline>,
    )
    const heading = screen.getByRole("heading", { level: 3, name: "Version 2.4" })
    expect(heading).toHaveAttribute("data-slot", "timeline-title")
    expect(heading).toHaveClass("font-medium")
  })

  it("underlines a link in a description", () => {
    const { container } = render(<Order />)
    expect(slot(container, "timeline-description")).toHaveClass("[&_a]:underline", "text-muted-foreground")
  })

  it("shows the keyboard's focus on a link in a description", () => {
    const { container } = render(<Order />)
    expect(slot(container, "timeline-description")).toHaveClass("[&_a:focus-visible]:outline-2", "[&_a:focus-visible]:outline-solid", "[&_a:focus-visible]:outline-ring")
  })

  it("lays the events in a row with orientation horizontal", () => {
    const { container, rerender } = render(<Order />)
    expect(slot(container, "timeline")).toHaveAttribute("data-orientation", "vertical")
    expect(slot(container, "timeline")).toHaveClass("flex-col")
    rerender(<Order orientation="horizontal" />)
    expect(slot(container, "timeline")).toHaveAttribute("data-orientation", "horizontal")
    expect(slot(container, "timeline")).toHaveClass("flex-row")
    expect(slot(container, "timeline-item")).toHaveClass("group-data-[orientation=horizontal]/timeline:flex-1")
  })

  describe("examples", () => {
    const own = Object.entries(examples).filter(([name]) => name.startsWith("timeline-"))

    it("has an example for every case on its docs page", () => {
      expect(own.map(([name]) => name).sort()).toEqual(["demo", "headings", "horizontal", "icons", "rtl", "status"].map((name) => `timeline-${name}`))
    })

    it.each(own)("%s is a named list with no axe violations", async (_name, Example) => {
      const { container } = render(<Example />)
      expect(screen.getByRole("list")).toHaveAccessibleName()
      await expectNoA11yViolations(container)
    })
  })
})
