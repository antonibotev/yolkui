import userEvent from "@testing-library/user-event"
import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { Spinner } from "@/components/ui/spinner"
import SpinnerAlone from "@/components/examples/spinner-alone"
import SpinnerBadge from "@/components/examples/spinner-badge"
import SpinnerButton from "@/components/examples/spinner-button"
import SpinnerColor from "@/components/examples/spinner-color"
import SpinnerDemo from "@/components/examples/spinner-demo"
import SpinnerInputGroup from "@/components/examples/spinner-input-group"
import SpinnerRtl from "@/components/examples/spinner-rtl"
import SpinnerSize from "@/components/examples/spinner-size"
import { expectNoA11yViolations } from "./a11y"

const spinners = (container: Element) => [...container.querySelectorAll("svg[data-slot=spinner]")]

describe("Spinner", () => {
  it("is a status named Loading", () => {
    render(<Spinner />)
    const spinner = screen.getByRole("status", { name: "Loading" })
    expect(spinner.tagName.toLowerCase()).toBe("svg")
    expect(spinner).toHaveAttribute("data-slot", "spinner")
  })

  it("takes another name through aria-label", () => {
    render(<Spinner aria-label="Loading comments" />)
    expect(screen.getByRole("status", { name: "Loading comments" })).toBeInTheDocument()
  })

  it("leaves the accessibility tree with aria-hidden", () => {
    const { container } = render(<Spinner aria-hidden="true" />)
    expect(screen.queryByRole("status")).toBeNull()
    expect(spinners(container)).toHaveLength(1)
  })

  it("is 16px with a 1.5px line by default, in the text colour", () => {
    render(<Spinner />)
    const spinner = screen.getByRole("status")
    expect(spinner).toHaveAttribute("width", "16")
    expect(spinner).toHaveAttribute("height", "16")
    expect(spinner).toHaveAttribute("viewBox", "0 0 24 24")
    expect(spinner).toHaveAttribute("stroke", "currentColor")
    expect(spinner).toHaveAttribute("stroke-width", "2.25")
    expect(spinner).toHaveAttribute("fill", "none")
  })

  // 1.5px on the 24 grid is 36 / size; from 24px up it is Lucide's own 2.
  it.each([
    ["size-3", "3"],
    ["size-3.5", "2.571"],
    ["size-4", "2.25"],
    ["size-5", "1.8"],
    ["size-6", "2"],
    ["size-8", "2"],
  ])("with %s the line is drawn with stroke-width %s", (size, stroke) => {
    render(<Spinner className={size} />)
    expect(screen.getByRole("status")).toHaveClass(size)
    expect(screen.getByRole("status")).toHaveAttribute("stroke-width", stroke)
  })

  it("reads the size among other classes and ignores a size behind a breakpoint", () => {
    const { rerender } = render(<Spinner className="text-muted-foreground size-5 me-2" />)
    expect(screen.getByRole("status")).toHaveAttribute("stroke-width", "1.8")
    rerender(<Spinner className="md:size-6" />)
    expect(screen.getByRole("status")).toHaveAttribute("stroke-width", "2.25")
  })

  it("has no size class of its own, so a Button or a Badge can size it", () => {
    render(<Spinner />)
    expect(screen.getByRole("status").getAttribute("class")).not.toMatch(/size-/)
  })

  it("spins, and slows down under reduced motion", () => {
    render(<Spinner />)
    expect(screen.getByRole("status")).toHaveClass("animate-spin", "motion-reduce:animate-[spin_2s_linear_infinite]", "shrink-0")
  })

  it("passes other props to the svg", () => {
    render(<Spinner id="saving" data-testid="spinner" />)
    expect(screen.getByTestId("spinner")).toHaveAttribute("id", "saving")
  })
})

describe("Spinner examples", () => {
  it("the demo says the words in a status and hides the spinner beside them", () => {
    const { container } = render(<SpinnerDemo />)
    expect(screen.getByRole("status")).toHaveTextContent("Processing payment…")
    expect(spinners(container)[0]).toHaveAttribute("aria-hidden", "true")
  })

  it("the spinner on its own says what is loading", () => {
    render(<SpinnerAlone />)
    expect(screen.getByRole("status", { name: "Loading comments" })).toBeInTheDocument()
  })

  it("the size and color examples name one spinner and hide the rest", () => {
    for (const Example of [SpinnerSize, SpinnerColor]) {
      const { container, unmount } = render(<Example />)
      expect(spinners(container)).toHaveLength(5)
      expect(screen.getAllByRole("status", { name: "Loading" })).toHaveLength(1)
      unmount()
    }
  })

  it("the button example uses Button's own loading", async () => {
    const user = userEvent.setup()
    render(<SpinnerButton />)
    const save = screen.getByRole("button", { name: "Save changes" })
    expect(save).not.toHaveAttribute("aria-busy")
    await user.click(save)
    expect(save).toHaveAttribute("aria-busy", "true")
    expect(save).toHaveAttribute("aria-disabled", "true")
    expect(screen.getByRole("button", { name: "Refresh" })).toHaveAttribute("aria-busy", "true")
  })

  it("the badge example hides each spinner: the label says it", () => {
    const { container } = render(<SpinnerBadge />)
    expect(spinners(container)).toHaveLength(3)
    for (const spinner of spinners(container)) {
      expect(spinner).toHaveAttribute("aria-hidden", "true")
      expect(spinner.parentElement).toHaveAttribute("data-slot", "badge")
    }
  })

  it("the input group example names the check", () => {
    render(<SpinnerInputGroup />)
    expect(screen.getByRole("textbox", { name: "Username" })).toHaveValue("maya.chen")
    expect(screen.getByRole("status", { name: "Checking the username" })).toBeInTheDocument()
  })

  it("the right-to-left example is Arabic in an RTL box", () => {
    const { container } = render(<SpinnerRtl />)
    expect(container.firstElementChild).toHaveAttribute("dir", "rtl")
    expect(container.firstElementChild).toHaveAttribute("lang", "ar")
  })

  it.each([
    ["demo", SpinnerDemo],
    ["alone", SpinnerAlone],
    ["size", SpinnerSize],
    ["color", SpinnerColor],
    ["button", SpinnerButton],
    ["badge", SpinnerBadge],
    ["input group", SpinnerInputGroup],
    ["right to left", SpinnerRtl],
  ])("the %s example has no axe violations", async (_name, Example) => {
    const { container } = render(<Example />)
    await expectNoA11yViolations(container)
  })
})
