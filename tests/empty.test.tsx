import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import EmptyAvatar from "@/components/examples/empty-avatar"
import EmptyAvatarGroup from "@/components/examples/empty-avatar-group"
import EmptyBackground from "@/components/examples/empty-background"
import EmptyDemo from "@/components/examples/empty-demo"
import EmptyInputGroup from "@/components/examples/empty-input-group"
import EmptyLoading from "@/components/examples/empty-loading"
import EmptyOutline from "@/components/examples/empty-outline"
import EmptyRtl from "@/components/examples/empty-rtl"
import { expectNoA11yViolations } from "./a11y"

const slot = (container: Element, name: string) => container.querySelector<HTMLElement>(`[data-slot=${name}]`)!

function Whole() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <svg />
        </EmptyMedia>
        <EmptyTitle>No messages yet</EmptyTitle>
        <EmptyDescription>
          New messages show up here. <a href="#help">Read how</a>
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <button type="button">Write a message</button>
      </EmptyContent>
    </Empty>
  )
}

describe("Empty", () => {
  it("renders every part as a div with shadcn's data-slot", () => {
    const { container } = render(<Whole />)
    for (const name of ["empty", "empty-header", "empty-icon", "empty-title", "empty-description", "empty-content"]) {
      expect(slot(container, name), name).toBeInTheDocument()
      expect(slot(container, name).tagName, name).toBe("DIV")
    }
  })

  it("centres its children and grows to fill a flex parent", () => {
    const { container } = render(<Whole />)
    expect(slot(container, "empty")).toHaveClass("flex", "flex-1", "flex-col", "items-center", "justify-center", "text-center", "p-6", "rounded-xl", "gap-4")
  })

  it("has no edge until border asks for one, and then it is dashed", () => {
    const { container } = render(<Empty className="border" />)
    expect(slot(container, "empty")).toHaveClass("border", "border-dashed", "forced-colors:border-[CanvasText]")
  })

  it("has no role: it is plain content", () => {
    const { container } = render(<Whole />)
    for (const name of ["empty", "empty-header", "empty-title", "empty-description", "empty-content"]) expect(slot(container, name)).not.toHaveAttribute("role")
  })

  it("keeps the header and the content 384 wide at most", () => {
    const { container } = render(<Whole />)
    expect(slot(container, "empty-header")).toHaveClass("max-w-sm", "gap-2")
    expect(slot(container, "empty-content")).toHaveClass("max-w-sm", "w-full", "min-w-0", "gap-3")
  })

  it("draws the icon media as a 40 square that a screen reader skips", () => {
    const { container } = render(<Whole />)
    const media = slot(container, "empty-icon")
    expect(media).toHaveAttribute("data-variant", "icon")
    expect(media).toHaveAttribute("aria-hidden", "true")
    expect(media).toHaveClass("size-10", "rounded-lg", "bg-secondary", "text-secondary-foreground", "forced-colors:border")
    expect(media).toHaveClass("[&_svg:not([class*='size-'])]:size-4", "[&_svg:not([class*='size-'])]:[stroke-width:2.25]")
  })

  it("leaves the default media readable and unstyled", () => {
    const { container } = render(<EmptyMedia>Photo</EmptyMedia>)
    const media = slot(container, "empty-icon")
    expect(media).toHaveAttribute("data-variant", "default")
    expect(media).not.toHaveAttribute("aria-hidden")
    expect(media).not.toHaveClass("size-10", "bg-secondary")
  })

  it("lets aria-hidden be set on the default media and unset on the icon one", () => {
    const { container, rerender } = render(<EmptyMedia aria-hidden="true" />)
    expect(slot(container, "empty-icon")).toHaveAttribute("aria-hidden", "true")
    rerender(<EmptyMedia variant="icon" aria-hidden={false} />)
    expect(slot(container, "empty-icon")).toHaveAttribute("aria-hidden", "false")
  })

  it("renders the title as a heading through render and keeps its class and slot", () => {
    render(<EmptyTitle render={<h2 />}>No results</EmptyTitle>)
    const title = screen.getByRole("heading", { level: 2, name: "No results" })
    expect(title).toHaveAttribute("data-slot", "empty-title")
    expect(title).toHaveClass("text-h6", "font-semibold")
  })

  it("underlines a link in the description and gives it a focus outline", () => {
    const { container } = render(<Whole />)
    expect(slot(container, "empty-description")).toHaveClass(
      "text-muted-foreground",
      "[&_a]:underline",
      "[&_a]:outline-none",
      "[&_a:focus-visible]:outline-2",
      "[&_a:focus-visible]:outline-solid",
      "[&_a:focus-visible]:outline-ring",
    )
    expect(screen.getByRole("link", { name: "Read how" })).toBeInTheDocument()
  })

  it.each([
    ["Empty", Empty, "empty"],
    ["EmptyHeader", EmptyHeader, "empty-header"],
    ["EmptyMedia", EmptyMedia, "empty-icon"],
    ["EmptyTitle", EmptyTitle, "empty-title"],
    ["EmptyDescription", EmptyDescription, "empty-description"],
    ["EmptyContent", EmptyContent, "empty-content"],
  ])("%s merges a className and passes other props", (_name, Part, name) => {
    const { container } = render(<Part className="mt-10" id="custom" />)
    expect(slot(container, name)).toHaveClass("mt-10")
    expect(slot(container, name)).toHaveAttribute("id", "custom")
  })
})

describe("Empty examples", () => {
  it("the demo has a heading, a description, two buttons and a link", () => {
    render(<EmptyDemo />)
    expect(screen.getByRole("heading", { level: 3, name: "No projects yet" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Create project" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Import project" })).toBeInTheDocument()
    expect(screen.getByRole("link", { name: "Learn more" })).toBeInTheDocument()
  })

  it("the outline example draws the dashed edge", () => {
    const { container } = render(<EmptyOutline />)
    expect(slot(container, "empty")).toHaveClass("border", "border-dashed")
  })

  it("the background example fills the frame and lifts the icon square off it", () => {
    const { container } = render(<EmptyBackground />)
    expect(slot(container, "empty")).toHaveClass("bg-muted")
    expect(slot(container, "empty-icon")).toHaveClass("bg-background")
    expect(slot(container, "empty-icon")).not.toHaveClass("bg-secondary")
  })

  it("the avatar example keeps the person's name readable", () => {
    const { container } = render(<EmptyAvatar />)
    expect(slot(container, "empty-icon")).not.toHaveAttribute("aria-hidden")
    expect(slot(container, "empty-icon").querySelector("[data-slot=avatar]")).toBeInTheDocument()
  })

  it("the avatar group example hides its decorative pictures", () => {
    const { container } = render(<EmptyAvatarGroup />)
    expect(slot(container, "empty-icon")).toHaveAttribute("aria-hidden", "true")
    expect(screen.getByRole("button", { name: "Invite members" })).toBeInTheDocument()
  })

  it("the input group example has a named search field and an underlined link", () => {
    render(<EmptyInputGroup />)
    expect(screen.getByRole("searchbox", { name: "Search the site" })).toBeInTheDocument()
    expect(screen.getByRole("link", { name: "Contact support" })).toBeInTheDocument()
  })

  it("the loading example says what is going on in a status and hides the spinner", () => {
    const { container } = render(<EmptyLoading />)
    expect(container.querySelector("[data-slot=empty-header]")).toHaveAttribute("role", "status")
    expect(container.querySelector("[data-slot=empty-header]")).toHaveTextContent("Processing your request")
    expect(container.querySelector("svg[data-slot=spinner]")!.closest("[aria-hidden=true]")).toBe(slot(container, "empty-icon"))
    expect(screen.getByRole("button", { name: "Cancel" })).toBeInTheDocument()
  })

  it("the right-to-left example is Arabic in an RTL box", () => {
    const { container } = render(<EmptyRtl />)
    expect(slot(container, "empty")).toHaveAttribute("dir", "rtl")
    expect(slot(container, "empty")).toHaveAttribute("lang", "ar")
  })

  it.each([
    ["demo", EmptyDemo],
    ["outline", EmptyOutline],
    ["background", EmptyBackground],
    ["avatar", EmptyAvatar],
    ["avatar group", EmptyAvatarGroup],
    ["input group", EmptyInputGroup],
    ["loading", EmptyLoading],
    ["right to left", EmptyRtl],
  ])("the %s example has no axe violations", async (_name, Example) => {
    const { container } = render(<Example />)
    await expectNoA11yViolations(container)
  })
})
