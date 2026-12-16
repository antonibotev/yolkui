import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import CardDemo from "@/components/examples/card-demo"
import CardDivider from "@/components/examples/card-divider"
import CardFooterExample from "@/components/examples/card-footer"
import CardImage from "@/components/examples/card-image"
import CardImageEnd from "@/components/examples/card-image-end"
import CardSmall from "@/components/examples/card-small"
import { expectNoA11yViolations } from "./a11y"

function Example({ size }: { size?: "default" | "sm" }) {
  return (
    <Card size={size}>
      <CardHeader>
        <CardTitle>Invite your team</CardTitle>
        <CardDescription>Everyone you invite can edit this workspace.</CardDescription>
        <CardAction>
          <button type="button">Copy link</button>
        </CardAction>
      </CardHeader>
      <CardContent>Members</CardContent>
      <CardFooter>
        <button type="button">Manage seats</button>
      </CardFooter>
    </Card>
  )
}

const slot = (name: string) => document.querySelector(`[data-slot=${name}]`)!

describe("Card", () => {
  it("renders shadcn's parts and data-slots, so pasted code keeps working", () => {
    render(<Example />)
    for (const name of ["card", "card-header", "card-title", "card-description", "card-action", "card-content", "card-footer"]) {
      expect(slot(name)).toBeInTheDocument()
    }
  })

  it("is a plain container with no role, and the title is no heading by default", () => {
    render(<Example />)
    expect(slot("card").tagName).toBe("DIV")
    expect(slot("card")).not.toHaveAttribute("role")
    expect(screen.queryByRole("heading")).toBeNull()
  })

  it("lets the page choose the heading level and the card's element", () => {
    render(
      <Card render={<article />}>
        <CardHeader>
          <CardTitle render={<h2 />}>Storage</CardTitle>
        </CardHeader>
      </Card>,
    )
    expect(screen.getByRole("heading", { level: 2, name: "Storage" })).toHaveAttribute("data-slot", "card-title")
    expect(screen.getByRole("article")).toHaveAttribute("data-slot", "card")
  })

  it("exposes its size and spaces it, 16 at both sizes, through one variable", () => {
    const { rerender } = render(<Example />)
    expect(slot("card")).toHaveAttribute("data-size", "default")
    expect(slot("card")).toHaveClass("[--card-spacing:--spacing(4)]", "data-[size=sm]:[--card-spacing:--spacing(4)]")

    rerender(<Example size="sm" />)
    expect(slot("card")).toHaveAttribute("data-size", "sm")
  })

  it("sizes its parts from variables on the nearest card, so a nested card keeps its own size", () => {
    render(
      <Card size="sm">
        <CardContent>
          <Example />
        </CardContent>
      </Card>,
    )
    const inner = document.querySelectorAll("[data-slot=card]")[1]
    expect(inner).toHaveAttribute("data-size", "default")
    // The parts read --card-* set on their own card, never an ancestor's data-size.
    for (const part of inner.querySelectorAll("[data-slot^=card-]")) {
      expect(part.className).not.toMatch(/group-data-\[size/)
    }
    expect(inner.querySelector("[data-slot=card-title]")).toHaveClass("text-(length:--card-title)")
  })

  it("keeps the description at 14 at sm, so a muted sentence stays readable", () => {
    render(<Example size="sm" />)
    expect(slot("card").className).not.toMatch(/data-\[size=sm\]:\[--card-description/)
    expect(slot("card")).toHaveClass("[--card-description:var(--text-body-sm)]")
  })

  it("spans the action over the header's explicit rows only, so a header with no description gains no empty row", () => {
    render(<Example />)
    expect(slot("card-action")).toHaveClass("row-span-full")
    expect(slot("card-action")).not.toHaveClass("row-span-2")
  })

  it("lets a className resize the title", () => {
    render(<CardTitle className="text-h4">Revenue</CardTitle>)
    expect(screen.getByText("Revenue")).toHaveClass("text-h4")
    expect(screen.getByText("Revenue")).not.toHaveClass("text-(length:--card-title)")
  })

  it("keeps its edge and spacing when a className is passed", () => {
    render(<Card className="max-w-sm">Body</Card>)
    expect(slot("card")).toHaveClass("max-w-sm", "ring-1", "ring-hairline", "rounded-xl")
  })

  it("keeps its bottom padding under a footer, which has no fill or line of its own", () => {
    render(<Example />)
    expect(slot("card")).toHaveClass("py-(--card-spacing)")
    expect(slot("card")).not.toHaveClass("has-[>[data-slot=card-footer]]:pb-0")
    expect(slot("card-footer")).not.toHaveClass("border-t", "bg-muted/50")
  })

  it("clips edge-to-edge content to its corners without becoming a scroll container", () => {
    render(<Example />)
    expect(slot("card")).toHaveClass("overflow-clip")
    expect(slot("card")).not.toHaveClass("overflow-hidden")
  })

  it("can shrink inside a grid or flex column, since clip keeps the automatic minimum width", () => {
    render(<Example />)
    expect(slot("card")).toHaveClass("min-w-0")
  })

  it("never lets content run past the clipped edge: long words break, the title column can shrink, the footer wraps", () => {
    render(<Example />)
    expect(slot("card")).toHaveClass("wrap-break-word")
    expect(slot("card-header")).toHaveClass("grid-cols-[minmax(0,1fr)]", "has-[>[data-slot=card-action]]:grid-cols-[minmax(0,1fr)_auto]")
    expect(slot("card-footer")).toHaveClass("flex-wrap")
  })

  it("gives avatars inside its own colour for their cutout ring, the footer included", () => {
    render(<Example />)
    expect(slot("card")).toHaveClass("[--avatar-cutout:var(--color-card)]")
    expect(slot("card-footer").className).not.toContain("--avatar-cutout")
  })

  it("puts footer actions at the end, and a className can move them", () => {
    render(
      <>
        <Card><CardFooter>a</CardFooter></Card>
        <Card><CardFooter className="justify-between">b</CardFooter></Card>
      </>,
    )
    const [end, between] = document.querySelectorAll("[data-slot=card-footer]")
    expect(end).toHaveClass("justify-end")
    expect(between).toHaveClass("justify-between")
    expect(between).not.toHaveClass("justify-end")
  })

  it("keeps the card's spacing under an optional border-t on the footer, as on the header", () => {
    render(<Example />)
    expect(slot("card-footer")).toHaveClass("[.border-t]:pt-(--card-spacing)")
    expect(slot("card-header")).toHaveClass("[.border-b]:pb-(--card-spacing)")
  })

  it("keeps the footer at the bottom when a row stretches the card", () => {
    render(<Example />)
    expect(slot("card-footer")).toHaveClass("mt-auto")
  })

  it("keeps the header out of size containment, so a card sized by its content keeps the title's width", () => {
    render(<Example />)
    expect(slot("card-header").className).not.toMatch(/@container/)
  })

  it("drops the padding at an end that holds an image, picture or video", () => {
    render(<Card>Body</Card>)
    expect(slot("card")).toHaveClass(
      "has-[>:is(img,picture,video):first-child]:pt-0",
      "has-[>:is(img,picture,video):last-child]:pb-0",
    )
  })

  it("has no accessibility violations", async () => {
    const { container } = render(<Example />)
    await expectNoA11yViolations(container)
  })

  it.each([
    ["demo", CardDemo],
    ["small", CardSmall],
    ["footer", CardFooterExample],
    ["divider", CardDivider],
    ["image", CardImage],
    ["image at the end", CardImageEnd],
  ])("has no axe violations in the %s example, and its title is a heading", async (_name, Example) => {
    const { container } = render(<Example />)
    await expectNoA11yViolations(container)
    expect(container.querySelector("[data-slot=card-title]")?.tagName).toMatch(/^H\d$/)
  })
})
