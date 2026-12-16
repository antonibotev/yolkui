import * as React from "react"
import { act, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"

import ProgressBarOnly from "@/components/examples/progress-bar-only"
import ProgressDemo from "@/components/examples/progress-demo"
import ProgressFormat from "@/components/examples/progress-format"
import ProgressIndeterminate from "@/components/examples/progress-indeterminate"
import ProgressRtl from "@/components/examples/progress-rtl"
import ProgressTones from "@/components/examples/progress-tones"
import ProgressUpload from "@/components/examples/progress-upload"
import { Progress, ProgressLabel, ProgressValue } from "@/components/ui/progress"
import { expectNoA11yViolations } from "./a11y"

const nextFrame = () => new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve, 0)))

afterEach(() => {
  vi.restoreAllMocks()
  vi.useRealTimers()
})

describe("Progress", () => {
  it("has shadcn's parts and data-slots, the bar after the children", () => {
    const { container } = render(
      <Progress value={56}>
        <ProgressLabel>Upload progress</ProgressLabel>
        <ProgressValue />
      </Progress>,
    )
    const root = container.querySelector("[data-slot=progress]")!
    // Base UI adds a visually hidden span of its own at the end; only our parts count.
    const slots = [...root.children].map((child) => child.getAttribute("data-slot")).filter(Boolean)
    expect(slots).toEqual([
      "progress-label",
      "progress-value",
      "progress-track",
    ])
    expect(root.querySelector("[data-slot=progress-track] > [data-slot=progress-indicator]")).not.toBeNull()
  })

  it("is a progressbar named by its label, with its value", () => {
    render(<ProgressDemo />)
    const bar = screen.getByRole("progressbar", { name: "Upload progress" })
    expect(bar).toHaveAttribute("aria-valuenow", "56")
    expect(bar).toHaveAttribute("aria-valuemin", "0")
    expect(bar).toHaveAttribute("aria-valuemax", "100")
    expect(screen.getByText("56%")).toHaveAttribute("data-slot", "progress-value")
  })

  it("sets the fill's width from the value", () => {
    const { container } = render(<ProgressDemo />)
    const fill = container.querySelector<HTMLElement>("[data-slot=progress-indicator]")!
    expect(fill.style.width).toBe("56%")
  })

  it("is 4px, the fill neutral by default, our type roles, the value in the mono font", () => {
    const { container } = render(<ProgressDemo />)
    expect(container.querySelector("[data-slot=progress-track]")).toHaveClass("h-1", "rounded-full", "bg-muted")
    expect(container.querySelector("[data-slot=progress]")).toHaveAttribute("data-tone", "neutral")
    expect(container.querySelector("[data-slot=progress]")!.className).toContain("[--progress-fill:var(--color-primary)]")
    expect(container.querySelector("[data-slot=progress-value]")).toHaveClass("font-mono", "tabular-nums", "ms-auto", "text-body-sm")
    expect(container.querySelector("[data-slot=progress-label]")).toHaveClass("text-label")
  })

  it("takes the tone the page sets, and a failed bar's label turns red", () => {
    const { container } = render(<ProgressTones />)
    const bars = container.querySelectorAll("[data-slot=progress]")
    expect([...bars].map((bar) => bar.getAttribute("data-tone"))).toEqual(["neutral", "success", "destructive"])
    expect(bars[1].className).toContain("--color-success")
    expect(bars[2].querySelector("[data-slot=progress-label]")!.className).toContain(
      "group-data-[tone=destructive]/progress:text-destructive-subtle-foreground",
    )
  })

  it("never turns green by itself at 100%", () => {
    const { container } = render(
      <Progress value={100}>
        <ProgressLabel>Done</ProgressLabel>
      </Progress>,
    )
    const root = container.querySelector("[data-slot=progress]")!
    expect(root).toHaveAttribute("data-tone", "neutral")
    expect(root).toHaveAttribute("data-complete")
  })

  it("is indeterminate with value={null}: no value, a sliding piece", () => {
    const { container } = render(<ProgressIndeterminate />)
    const bar = screen.getByRole("progressbar", { name: "Preparing your export…" })
    expect(bar).not.toHaveAttribute("aria-valuenow")
    const fill = container.querySelector<HTMLElement>("[data-slot=progress-indicator]")!
    expect(fill).toHaveAttribute("data-indeterminate")
    expect(fill.style.width).toBe("")
    expect(fill.className).toContain("data-indeterminate:animate-[yolk-progress-indeterminate_1.5s_ease-in-out_infinite]")
    // It rests in the middle: if the animation cannot load it never looks like 33%.
    expect(fill.className).toContain("data-indeterminate:start-1/3")
    // Under reduced motion it stays there and fades in and out.
    expect(fill.className).toContain("motion-reduce:data-indeterminate:animate-[yolk-progress-pulse_2s_ease-in-out_infinite]")
  })

  it("brings its keyframes along, once however many bars there are", () => {
    render(
      <>
        <ProgressIndeterminate />
        <ProgressIndeterminate />
      </>,
    )
    const styles = document.querySelectorAll('style[data-href="yolk-progress-indeterminate"], style[href="yolk-progress-indeterminate"]')
    expect(styles.length).toBe(1)
    expect(styles[0].textContent).toContain("@keyframes yolk-progress-indeterminate")
    // translate runs on the compositor; --progress-direction turns it around under RTL.
    expect(styles[0].textContent).toContain("translate:calc(-200% * var(--progress-direction,1)) 0")
    expect(styles[0].textContent).toContain("@keyframes yolk-progress-pulse")
    const fill = document.querySelector("[data-slot=progress-indicator]")!
    expect(fill.className).toContain("rtl:[--progress-direction:-1]")
  })

  it("writes the value in its own words, for the eye and for a screen reader", () => {
    render(<ProgressFormat />)
    const bar = screen.getByRole("progressbar", { name: "Downloading backup.zip" })
    expect(bar).toHaveAttribute("aria-valuemax", "40")
    expect(bar).toHaveAttribute("aria-valuetext", "12 of 40 MB")
    expect(screen.getByText("12 of 40 MB")).toBeInTheDocument()
  })

  it("min and max set the range, so the fill and the value follow it", () => {
    render(
      <Progress value={30} min={20} max={40} aria-label="Battery">
        <ProgressValue />
      </Progress>,
    )
    const bar = screen.getByRole("progressbar")
    expect(bar).toHaveAttribute("aria-valuemin", "20")
    expect(bar).toHaveAttribute("aria-valuemax", "40")
    expect(bar).toHaveAttribute("aria-valuenow", "30")
    expect(bar.querySelector<HTMLElement>("[data-slot=progress-indicator]")!.style.width).toBe("50%")
    expect(bar.querySelector("[data-slot=progress-value]")).toHaveTextContent("50%")
  })

  it("format writes the value itself with Intl's options, for the eye and for a screen reader", () => {
    render(
      <Progress value={12} max={40} format={{ style: "unit", unit: "megabyte" }} aria-label="Download">
        <ProgressValue />
      </Progress>,
    )
    const bar = screen.getByRole("progressbar")
    expect(bar.querySelector("[data-slot=progress-value]")).toHaveTextContent("12 MB")
    expect(bar).toHaveAttribute("aria-valuetext", "12 MB")
    expect(bar.querySelector<HTMLElement>("[data-slot=progress-indicator]")!.style.width).toBe("30%")
  })

  it("aria-valuetext gives a screen reader fixed words in place of the number", () => {
    render(<Progress value={2} max={5} aria-label="Setup" aria-valuetext="Step 2 of 5" />)
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuetext", "Step 2 of 5")
  })

  it("is named by aria-label without a label", () => {
    render(<ProgressBarOnly />)
    expect(screen.getByRole("progressbar", { name: "Profile complete" })).toBeInTheDocument()
  })

  it("follows dir and locale in a right-to-left page", () => {
    const { container } = render(<ProgressRtl />)
    expect(container.querySelector("[data-slot=progress]")).toHaveAttribute("dir", "rtl")
    expect(screen.getByRole("progressbar", { name: "تقدم الرفع" })).toBeInTheDocument()
    expect(container.querySelector("[data-slot=progress-value]")!.textContent).toBe(
      new Intl.NumberFormat("ar-EG", { style: "percent" }).format(0.56),
    )
  })

  it("keeps a page's ref and className, also as a function of the state", () => {
    const ref = React.createRef<HTMLDivElement>()
    const { container } = render(
      <Progress ref={ref} value={100} aria-label="Done" className={(state) => (state.status === "complete" ? "is-done" : "")} />,
    )
    expect(ref.current).toBe(container.querySelector("[data-slot=progress]"))
    expect(ref.current).toHaveClass("is-done", "flex")
  })

  it("keeps an edge and its fill in forced colors", () => {
    const { container } = render(<ProgressDemo />)
    expect(container.querySelector("[data-slot=progress-track]")!.className).toContain("forced-colors:outline-[CanvasText]")
    expect(container.querySelector("[data-slot=progress-indicator]")!.className).toContain("forced-colors:bg-[CanvasText]")
  })

  it("warns in development when nothing names the bar", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    render(<Progress value={20} />)
    await waitFor(() =>
      expect(warn).toHaveBeenCalledWith(expect.stringContaining("YolkUI Progress: the bar has no name"), expect.anything()),
    )
  })

  it("does not warn when a label or aria-label names it", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    render(
      <>
        <ProgressDemo />
        <ProgressBarOnly />
        <ProgressIndeterminate />
      </>,
    )
    await nextFrame()
    expect(warn).not.toHaveBeenCalledWith(expect.stringContaining("YolkUI Progress"), expect.anything())
  })

  it("the upload example moves the value and turns green at the end", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    const { container } = render(<ProgressUpload />)
    await user.click(screen.getByRole("button", { name: "Upload" }))
    await act(async () => {
      vi.advanceTimersByTime(300 * 15)
    })
    const bar = screen.getByRole("progressbar", { name: "photos.zip uploaded" })
    expect(bar).toHaveAttribute("aria-valuenow", "100")
    expect(container.querySelector("[data-slot=progress]")).toHaveAttribute("data-tone", "success")
    expect(screen.getByRole("button", { name: "Upload again" })).toBeInTheDocument()
  })

  for (const [name, Example] of Object.entries({
    ProgressDemo,
    ProgressTones,
    ProgressUpload,
    ProgressIndeterminate,
    ProgressFormat,
    ProgressBarOnly,
    ProgressRtl,
  })) {
    it(`${name} has no axe violations`, async () => {
      const { container } = render(<Example />)
      await expectNoA11yViolations(container)
    })
  }
})
