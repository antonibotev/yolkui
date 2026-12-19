import userEvent from "@testing-library/user-event"
import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { Skeleton } from "@/components/ui/skeleton"
import SkeletonCard from "@/components/examples/skeleton-card"
import SkeletonDemo from "@/components/examples/skeleton-demo"
import SkeletonForm from "@/components/examples/skeleton-form"
import SkeletonLoaded from "@/components/examples/skeleton-loaded"
import SkeletonRtl from "@/components/examples/skeleton-rtl"
import SkeletonTable from "@/components/examples/skeleton-table"
import SkeletonText from "@/components/examples/skeleton-text"
import { expectNoA11yViolations } from "./a11y"

const blocks = (container: Element) => [...container.querySelectorAll("[data-slot=skeleton]")]

describe("Skeleton", () => {
  it("is a div hidden from a screen reader", () => {
    render(<Skeleton data-testid="block" />)
    const block = screen.getByTestId("block")
    expect(block.tagName).toBe("DIV")
    expect(block).toHaveAttribute("data-slot", "skeleton")
    expect(block).toHaveAttribute("aria-hidden", "true")
  })

  it("pulses on the muted fill with 6px corners", () => {
    render(<Skeleton data-testid="block" />)
    expect(screen.getByTestId("block")).toHaveClass("animate-pulse", "rounded-md", "bg-muted")
  })

  it("stops the pulse under reduced motion", () => {
    render(<Skeleton data-testid="block" />)
    expect(screen.getByTestId("block")).toHaveClass("motion-reduce:animate-none")
  })

  it("keeps an outline in forced colors", () => {
    render(<Skeleton data-testid="block" />)
    expect(screen.getByTestId("block")).toHaveClass("forced-colors:outline-1", "forced-colors:outline-solid", "forced-colors:outline-[GrayText]")
  })

  it("takes its size and shape from className, which wins over the default corners", () => {
    render(<Skeleton data-testid="block" className="size-10 rounded-full" />)
    const block = screen.getByTestId("block")
    expect(block).toHaveClass("size-10", "rounded-full", "bg-muted")
    expect(block).not.toHaveClass("rounded-md")
  })

  it("can be read again with aria-hidden={false}", () => {
    render(<Skeleton data-testid="block" aria-hidden={false} />)
    expect(screen.getByTestId("block")).toHaveAttribute("aria-hidden", "false")
  })

  it("passes other props and children to the div", () => {
    render(
      <Skeleton data-testid="block" id="title-placeholder">
        <span>Invisible</span>
      </Skeleton>,
    )
    expect(screen.getByTestId("block")).toHaveAttribute("id", "title-placeholder")
    expect(screen.getByTestId("block")).toHaveTextContent("Invisible")
  })
})

describe("Skeleton examples", () => {
  it.each([
    ["demo", SkeletonDemo, "Loading profile", 3],
    ["text", SkeletonText, "Loading article", 3],
    ["card", SkeletonCard, "Loading project", 3],
    ["form", SkeletonForm, "Loading form", 5],
    ["table", SkeletonTable, "Loading invoices", 12],
    ["right to left", SkeletonRtl, "جارٍ تحميل الملف الشخصي", 3],
  ])("the %s example says it is loading once, in a busy region, and hides its blocks", (_name, Example, text, count) => {
    const { container } = render(<Example />)
    const region = container.querySelector("[aria-busy=true]")!
    expect(region).toHaveTextContent(text)
    expect(blocks(region)).toHaveLength(count)
    for (const block of blocks(region)) expect(block).toHaveAttribute("aria-hidden", "true")
  })

  it("the right-to-left example is Arabic in an RTL box", () => {
    const { container } = render(<SkeletonRtl />)
    expect(container.firstElementChild).toHaveAttribute("dir", "rtl")
    expect(container.firstElementChild).toHaveAttribute("lang", "ar")
  })

  it("the loaded example swaps the skeleton for the content and says so", async () => {
    const user = userEvent.setup()
    const { container } = render(<SkeletonLoaded />)
    // Button keeps a status line of its own, so the example's is found by its tag.
    const status = () => container.querySelector("p[role=status]")
    expect(blocks(container)).toHaveLength(3)
    expect(container.querySelector("[aria-busy]")).toHaveAttribute("aria-busy", "true")
    expect(status()).toHaveTextContent("Loading profile")

    await user.click(screen.getByRole("button", { name: "Show the content" }))
    expect(blocks(container)).toHaveLength(0)
    expect(container.querySelector("[aria-busy]")).toHaveAttribute("aria-busy", "false")
    expect(screen.getByText("Maya Chen")).toBeInTheDocument()
    expect(status()).toHaveTextContent("Profile loaded")

    await user.click(screen.getByRole("button", { name: "Show the skeleton" }))
    expect(blocks(container)).toHaveLength(3)
  })

  it.each([
    ["demo", SkeletonDemo],
    ["text", SkeletonText],
    ["card", SkeletonCard],
    ["form", SkeletonForm],
    ["table", SkeletonTable],
    ["loaded", SkeletonLoaded],
    ["right to left", SkeletonRtl],
  ])("the %s example has no axe violations", async (_name, Example) => {
    const { container } = render(<Example />)
    await expectNoA11yViolations(container)
  })
})
