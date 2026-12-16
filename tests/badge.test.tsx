import userEvent from "@testing-library/user-event"
import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { Badge } from "@/components/ui/badge"
import BadgeIcons from "@/components/examples/badge-icons"
import BadgeLink from "@/components/examples/badge-link"
import BadgeSizes from "@/components/examples/badge-sizes"
import BadgeTones from "@/components/examples/badge-tones"
import { expectNoA11yViolations } from "./a11y"

// The label sits in a span inside the badge, so tests reach the badge itself.
const badge = (text: string) => screen.getByText(text).closest("[data-slot=badge]")!

describe("Badge", () => {
  it("adds a decorative dot only for the dot emphasis", () => {
    const { rerender } = render(<Badge emphasis="dot">Paid</Badge>)
    const dot = badge("Paid").querySelector("[data-slot=badge-dot]")
    expect(dot).toHaveAttribute("aria-hidden", "true")

    rerender(<Badge emphasis="subtle">Paid</Badge>)
    expect(badge("Paid").querySelector("[data-slot=badge-dot]")).toBeNull()
  })

  it("sets the tone's colour variables, so emphasis can paint from them", () => {
    render(<Badge tone="success">Paid</Badge>)
    expect(badge("Paid")).toHaveClass("[--tone:var(--color-success)]")
    expect(badge("Paid")).toHaveClass("[--tone-subtle-foreground:var(--color-success-subtle-foreground)]")
  })

  it("keeps the tone variables when a className is passed", () => {
    render(
      <Badge tone="warning" className="ml-2 text-label">
        Expiring
      </Badge>,
    )
    expect(badge("Expiring")).toHaveClass("[--tone:var(--color-warning)]", "ml-2", "text-label")
    // text-label replaces the base text-caption: both set the size.
    expect(badge("Expiring")).not.toHaveClass("text-caption")
  })

  it("wraps its text in one span that truncates, so an icon is the only first or last child", () => {
    const count = 3
    render(
      <Badge tone="success">
        <svg data-testid="icon" />
        {count} new
      </Badge>,
    )
    const label = screen.getByText("3 new")
    expect(label.tagName).toBe("SPAN")
    expect(label).toHaveClass("min-w-0", "truncate")
    expect(screen.getByTestId("icon").nextElementSibling).toBe(label)
  })

  it("sizes icons to 12px unless they set their own, and keeps an edge in forced colors", () => {
    render(<Badge>Paid</Badge>)
    expect(badge("Paid")).toHaveClass(
      "[&>svg:not([class*='size-'])]:size-3",
      "forced-colors:border",
      "forced-colors:border-[CanvasText]",
      "max-w-full",
      "overflow-hidden",
    )
  })

  it("keeps the dot visible in forced colors", () => {
    render(<Badge emphasis="dot">Draft</Badge>)
    expect(badge("Draft").querySelector("[data-slot=badge-dot]")).toHaveClass(
      "forced-colors:bg-[CanvasText]",
      "forced-colors:forced-color-adjust-none",
    )
  })

  it("renders as a link through render, keeping its style and data-slot", () => {
    render(
      <Badge tone="accent" render={<a href="/tags/design" />}>
        Design
      </Badge>,
    )
    const link = screen.getByRole("link", { name: "Design" })
    expect(link).toHaveAttribute("href", "/tags/design")
    expect(link).toHaveAttribute("data-slot", "badge")
    expect(link).toHaveClass("[--tone:var(--color-accent-primary)]", "focus-visible:outline-2")
  })

  it("maps shadcn's variant names onto tone and emphasis, and lets those win", () => {
    render(
      <>
        <Badge variant="default">A</Badge>
        <Badge variant="secondary">B</Badge>
        <Badge variant="destructive">C</Badge>
        <Badge variant="outline">D</Badge>
        <Badge variant="destructive" emphasis="subtle">
          E
        </Badge>
      </>,
    )
    expect(badge("A")).toHaveClass("[--tone:var(--color-primary)]", "bg-(color:--tone)")
    expect(badge("B")).toHaveClass("bg-(color:--tone-subtle)")
    expect(badge("C")).toHaveClass("[--tone:var(--color-destructive)]", "bg-(color:--tone)")
    expect(badge("D")).toHaveClass("bg-transparent")
    expect(badge("E")).toHaveClass("[--tone:var(--color-destructive)]", "bg-(color:--tone-subtle)")
    expect(badge("A")).not.toHaveAttribute("variant")
  })

  it("takes the fill's own hover token when solid, the step Button uses", () => {
    render(<Badge tone="success" emphasis="solid">Paid</Badge>)
    expect(badge("Paid")).toHaveClass("[--tone-hover:var(--color-success-hover)]", "[:is(a,button)&]:not-disabled:not-aria-disabled:hover:bg-(color:--tone-hover)")
  })

  it("never lights a disabled badge button on hover, and fades it like Button", () => {
    render(
      <Badge render={<button type="button" disabled />} emphasis="solid">
        Archived
      </Badge>,
    )
    const button = screen.getByRole("button", { name: "Archived" })
    expect(button).toBeDisabled()
    expect(button).toHaveClass(
      "[:is(a,button)&]:not-disabled:not-aria-disabled:hover:bg-(color:--tone-hover)",
      "disabled:opacity-60",
      "disabled:cursor-not-allowed",
    )
  })

  it("has no axe violations", async () => {
    const { container } = render(
      <p>
        Status: <Badge tone="success">Paid</Badge> <Badge emphasis="dot">Draft</Badge>{" "}
        <Badge emphasis="outline">Beta</Badge> <Badge render={<a href="/tags/design" />}>Design</Badge>
      </p>,
    )
    await expectNoA11yViolations(container)
  })

  it("is never reached by Tab as plain text; as a link Tab reaches it with the focus outline", async () => {
    const user = userEvent.setup()
    render(
      <>
        <BadgeTones />
        <BadgeLink />
      </>,
    )
    await user.tab()
    const design = screen.getByRole("link", { name: "Design" })
    expect(design).toHaveFocus()
    expect(design).toHaveAttribute("data-slot", "badge")
    expect(design).toHaveClass("focus-visible:outline-2")
    await user.tab()
    expect(screen.getByRole("link", { name: "Engineering" })).toHaveFocus()
  })

  it.each([
    ["tones", BadgeTones],
    ["sizes", BadgeSizes],
    ["icons", BadgeIcons],
    ["link", BadgeLink],
  ])("has no axe violations in the %s example", async (_name, Example) => {
    const { container } = render(<Example />)
    await expectNoA11yViolations(container)
  })
})
