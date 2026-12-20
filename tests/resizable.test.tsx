import * as React from "react"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable"
import { examples } from "@/components/examples"
import { expectNoA11yViolations } from "./a11y"

const slot = (container: Element, name: string) => container.querySelector<HTMLElement>(`[data-slot=${name}]`)!
const slots = (container: Element, name: string) => [...container.querySelectorAll<HTMLElement>(`[data-slot=${name}]`)]
const value = (handle: HTMLElement) => Math.round(Number(handle.getAttribute("aria-valuenow")))

function Pair({ orientation = "horizontal", handle, first }: { orientation?: "horizontal" | "vertical"; handle?: React.ComponentProps<typeof ResizableHandle>; first?: React.ComponentProps<typeof ResizablePanel> }) {
  return (
    <ResizablePanelGroup orientation={orientation}>
      <ResizablePanel defaultSize="30%" minSize="20%" maxSize="60%" {...first}>
        One
      </ResizablePanel>
      <ResizableHandle aria-label="Resize one" {...handle} />
      <ResizablePanel>Two</ResizablePanel>
    </ResizablePanelGroup>
  )
}

// jsdom lays nothing out, and the engine sizes panels from what it measures: give every
// element a 400 by 200 box and report it once to each observer.
const box = { x: 0, y: 0, top: 0, left: 0, width: 400, height: 200, right: 400, bottom: 200, toJSON: () => ({}) }
beforeEach(() => {
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue(box as DOMRect)
  vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(400)
  vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(200)
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(private callback: ResizeObserverCallback) {}
      observe(target: Element) {
        const size = [{ inlineSize: 400, blockSize: 200 }]
        this.callback([{ target, contentRect: box, borderBoxSize: size, contentBoxSize: size, devicePixelContentBoxSize: size } as unknown as ResizeObserverEntry], this as unknown as ResizeObserver)
      }
      unobserve() {}
      disconnect() {}
    },
  )
})
afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe("Resizable", () => {
  describe("structure", () => {
    it("renders the group, the panels and the handle with shadcn's data-slot", () => {
      const { container } = render(<Pair />)
      expect(slot(container, "resizable-panel-group")).toHaveClass("flex", "h-full", "w-full")
      expect(slots(container, "resizable-panel")).toHaveLength(2)
      expect(slot(container, "resizable-handle")).toBeInTheDocument()
    })

    it("keeps the panels and the handle direct children of the group, as the engine needs", () => {
      const { container } = render(<Pair />)
      const group = slot(container, "resizable-panel-group")
      expect([...group.children].map((child) => child.getAttribute("data-slot"))).toEqual(["resizable-panel", "resizable-handle", "resizable-panel"])
    })

    it("lays the panels in a row, or in a column with orientation vertical", () => {
      const { container, rerender } = render(<Pair />)
      expect(slot(container, "resizable-panel-group").style.flexDirection).toBe("row")
      rerender(<Pair orientation="vertical" />)
      expect(slot(container, "resizable-panel-group").style.flexDirection).toBe("column")
    })

    it("merges a className on the group and the handle and passes other props to the engine", () => {
      const { container } = render(
        <ResizablePanelGroup className="h-40" id="layout">
          <ResizablePanel id="one">One</ResizablePanel>
          <ResizableHandle className="bg-info" aria-label="Resize one" id="line" />
          <ResizablePanel>Two</ResizablePanel>
        </ResizablePanelGroup>,
      )
      expect(slot(container, "resizable-panel-group")).toHaveClass("h-40", "flex")
      expect(slot(container, "resizable-panel-group")).toHaveAttribute("id", "layout")
      expect(slot(container, "resizable-handle")).toHaveClass("bg-info")
      expect(slot(container, "resizable-handle")).not.toHaveClass("bg-border")
      expect(slot(container, "resizable-handle")).toHaveAttribute("aria-controls", "one")
    })
  })

  describe("the handle", () => {
    it("is a named separator with a value between the first panel's smallest and largest size", () => {
      render(<Pair />)
      const handle = screen.getByRole("separator", { name: "Resize one" })
      expect(handle).toHaveAttribute("tabindex", "0")
      expect(handle).toHaveAttribute("aria-orientation", "vertical")
      expect(value(handle)).toBe(30)
      expect(Math.round(Number(handle.getAttribute("aria-valuemin")))).toBe(20)
      expect(Math.round(Number(handle.getAttribute("aria-valuemax")))).toBe(60)
      expect(handle).toHaveAttribute("aria-controls", expect.stringMatching(/.+/))
    })

    it("is a horizontal separator between stacked panels", () => {
      render(<Pair orientation="vertical" />)
      expect(screen.getByRole("separator")).toHaveAttribute("aria-orientation", "horizontal")
      expect(screen.getByRole("separator")).toHaveClass("aria-[orientation=horizontal]:h-px", "aria-[orientation=horizontal]:w-full")
    })

    it("is a 1px line with a wider grab area, and shows focus as an outline", () => {
      render(<Pair />)
      expect(screen.getByRole("separator")).toHaveClass("w-px", "bg-border", "after:absolute", "after:-inset-x-0.5", "outline-none", "focus-visible:outline-2", "focus-visible:outline-solid", "focus-visible:outline-ring")
    })

    it("draws a grip with withHandle and none without", () => {
      const { container, rerender } = render(<Pair />)
      expect(slot(container, "resizable-handle-grip")).toBeNull()
      rerender(<Pair handle={{ withHandle: true }} />)
      expect(slot(container, "resizable-handle-grip")).toHaveClass("h-6", "w-1", "rounded-full")
    })

    it("hands its element to ref and to elementRef", () => {
      const ref = React.createRef<HTMLDivElement>()
      const elementRef = vi.fn()
      render(<Pair handle={{ ref, elementRef }} />)
      expect(ref.current).toBe(screen.getByRole("separator"))
      expect(elementRef).toHaveBeenCalledWith(screen.getByRole("separator"))
    })
  })

  describe("keyboard", () => {
    it("moves the line with the arrow keys along its axis", async () => {
      const user = userEvent.setup()
      render(<Pair />)
      const handle = screen.getByRole("separator")
      await user.tab()
      expect(handle).toHaveFocus()
      await user.keyboard("{ArrowRight}")
      expect(value(handle)).toBeGreaterThan(30)
      await user.keyboard("{ArrowLeft}{ArrowLeft}")
      expect(value(handle)).toBeLessThan(30)
      const before = value(handle)
      await user.keyboard("{ArrowUp}{ArrowDown}")
      expect(value(handle)).toBe(before)
    })

    it("moves a stacked line with ArrowUp and ArrowDown", async () => {
      const user = userEvent.setup()
      render(<Pair orientation="vertical" />)
      const handle = screen.getByRole("separator")
      await user.tab()
      await user.keyboard("{ArrowDown}")
      expect(value(handle)).toBeGreaterThan(30)
      await user.keyboard("{ArrowUp}{ArrowUp}")
      expect(value(handle)).toBeLessThan(30)
    })

    it("takes the panel to its smallest size on Home and its largest on End", async () => {
      const user = userEvent.setup()
      render(<Pair />)
      const handle = screen.getByRole("separator")
      await user.tab()
      await user.keyboard("{Home}")
      expect(value(handle)).toBe(20)
      await user.keyboard("{End}")
      expect(value(handle)).toBe(60)
      await user.keyboard("{ArrowRight}")
      expect(value(handle)).toBe(60)
    })

    it("closes a collapsible panel on Enter and opens it again", async () => {
      const user = userEvent.setup()
      render(<Pair first={{ collapsible: true, collapsedSize: "5%" }} />)
      const handle = screen.getByRole("separator")
      await user.tab()
      await user.keyboard("{Enter}")
      expect(value(handle)).toBe(5)
      await user.keyboard("{Enter}")
      expect(value(handle)).toBeGreaterThanOrEqual(20)
    })

    it("tells you each change through onLayoutChanged", async () => {
      const user = userEvent.setup()
      const onLayoutChanged = vi.fn()
      render(
        <ResizablePanelGroup onLayoutChanged={onLayoutChanged}>
          <ResizablePanel id="one" defaultSize="30%">
            One
          </ResizablePanel>
          <ResizableHandle aria-label="Resize one" />
          <ResizablePanel id="two">Two</ResizablePanel>
        </ResizablePanelGroup>,
      )
      onLayoutChanged.mockClear()
      await user.tab()
      await user.keyboard("{ArrowRight}")
      const [layout] = onLayoutChanged.mock.lastCall!
      expect(layout.one).toBeGreaterThan(30)
      expect(Math.round(layout.one + layout.two)).toBe(100)
    })
  })

  describe("disabled", () => {
    it("says so, stays in the Tab order and does not move", async () => {
      const user = userEvent.setup()
      render(<Pair handle={{ disabled: true }} />)
      const handle = screen.getByRole("separator")
      expect(handle).toHaveAttribute("aria-disabled", "true")
      expect(handle).toHaveAttribute("tabindex", "0")
      expect(handle).toHaveClass("aria-disabled:cursor-not-allowed")
      await user.tab()
      expect(handle).toHaveFocus()
      await user.keyboard("{ArrowRight}{End}")
      expect(value(handle)).toBe(30)
    })

    it("goes back to moving when it is enabled again", async () => {
      const user = userEvent.setup()
      const { rerender } = render(<Pair handle={{ disabled: true }} />)
      rerender(<Pair handle={{ disabled: false }} />)
      const handle = screen.getByRole("separator")
      expect(handle).not.toHaveAttribute("aria-disabled")
      await user.tab()
      await user.keyboard("{ArrowRight}")
      expect(value(handle)).toBeGreaterThan(30)
    })
  })

  describe("development warnings", () => {
    it("warns when nothing names a handle, and not when aria-label or aria-labelledby does", () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
      render(<Pair />)
      render(
        <ResizablePanelGroup>
          <ResizablePanel>
            <span id="name">Files</span>
          </ResizablePanel>
          <ResizableHandle aria-labelledby="name" />
          <ResizablePanel>Two</ResizablePanel>
        </ResizablePanelGroup>,
      )
      expect(warn).not.toHaveBeenCalled()
      render(<Pair handle={{ "aria-label": undefined }} />)
      expect(warn).toHaveBeenCalledWith(expect.stringContaining("ResizableHandle: give it a name"))
    })
  })

  describe("examples", () => {
    const own = Object.entries(examples).filter(([name]) => name.startsWith("resizable-"))

    it("has an example for every case on its docs page", () => {
      expect(own.map(([name]) => name).sort()).toEqual(["collapsible", "demo", "disabled", "handle", "rtl", "sizes", "vertical"].map((name) => `resizable-${name}`))
    })

    it.each(own)("%s names every handle and has no axe violations", async (_name, Example) => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
      const { container } = render(<Example />)
      for (const handle of screen.getAllByRole("separator")) expect(handle).toHaveAccessibleName()
      expect(warn).not.toHaveBeenCalled()
      await expectNoA11yViolations(container)
    })

    it("explains a disabled handle in a Tooltip when it takes focus", async () => {
      const user = userEvent.setup()
      const Example = examples["resizable-disabled"]
      render(<Example />)
      const handle = screen.getByRole("separator", { name: "Resize sidebar" })
      expect(handle).toHaveAttribute("aria-disabled", "true")
      await user.tab()
      expect(handle).toHaveFocus()
      expect(await screen.findByText("Locked while the layout is shared")).toBeInTheDocument()
      expect(handle).toHaveAccessibleDescription("Locked while the layout is shared")
    })

    // The swap of the sidebar's content rides on onResize, which the engine calls from a
    // real ResizeObserver: a browser test's job.
    it("shuts the collapsible sidebar to its 48px rail on Enter and opens it again", async () => {
      const user = userEvent.setup()
      const Example = examples["resizable-collapsible"]
      render(<Example />)
      const handle = screen.getByRole("separator", { name: "Resize sidebar" })
      await user.tab()
      await user.keyboard("{Enter}")
      expect(value(handle)).toBeLessThan(20)
      await user.keyboard("{Enter}")
      expect(value(handle)).toBeGreaterThanOrEqual(20)
    })
  })
})
