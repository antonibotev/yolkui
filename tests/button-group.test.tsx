import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { Button, ButtonLink } from "@/components/ui/button"
import { ButtonGroup, ButtonGroupSeparator, ButtonGroupText } from "@/components/ui/button-group"
import { Input } from "@/components/ui/input"
import ButtonGroupDemo from "@/components/examples/button-group-demo"
import { expectNoA11yViolations } from "./a11y"

describe("ButtonGroup", () => {
  it("is a named group", () => {
    render(
      <ButtonGroup aria-label="File">
        <Button>Archive</Button>
        <Button>Report</Button>
      </ButtonGroup>,
    )
    const group = screen.getByRole("group", { name: "File" })
    expect(group).toHaveAttribute("data-orientation", "horizontal")
    expect(screen.getAllByRole("button")).toHaveLength(2)
  })

  it("stacks vertically", () => {
    render(
      <ButtonGroup orientation="vertical" aria-label="Zoom">
        <Button>In</Button>
        <Button>Out</Button>
      </ButtonGroup>,
    )
    const group = screen.getByRole("group", { name: "Zoom" })
    expect(group).toHaveAttribute("data-orientation", "vertical")
    expect(group).toHaveClass("flex-col")
  })

  it("lets buttons and links expose their variant, which the group styles from", () => {
    render(
      <>
        <Button>Save</Button>
        <Button variant="accent-soft">Share</Button>
        <ButtonLink href="/docs" variant="outline">Docs</ButtonLink>
      </>,
    )
    expect(screen.getByRole("button", { name: "Save" })).toHaveAttribute("data-variant", "default")
    expect(screen.getByRole("button", { name: "Share" })).toHaveAttribute("data-variant", "accent-soft")
    expect(screen.getByRole("link", { name: "Docs" })).toHaveAttribute("data-variant", "outline")
  })

  it("keeps the separator out of the accessibility tree", () => {
    const { container } = render(
      <ButtonGroup aria-label="Range">
        <Button variant="secondary">Day</Button>
        <ButtonGroupSeparator />
        <Button variant="secondary">Week</Button>
      </ButtonGroup>,
    )
    const separator = container.querySelector("[data-slot=button-group-separator]")
    expect(separator).toHaveAttribute("aria-hidden", "true")
    expect(separator).toHaveAttribute("data-orientation", "vertical")
    expect(separator).toHaveClass("w-px")
  })

  it("renders text as static context", () => {
    render(
      <ButtonGroup aria-label="Pagination">
        <ButtonGroupText>1–10 of 240</ButtonGroupText>
        <Button variant="outline" size="icon" aria-label="Next page">›</Button>
      </ButtonGroup>,
    )
    expect(screen.getByText("1–10 of 240")).toHaveAttribute("data-slot", "button-group-text")
  })

  it("has no axe violations, nested groups included", async () => {
    const { container } = render(
      <ButtonGroup aria-label="Message actions">
        <ButtonGroup aria-label="File">
          <Button variant="outline">Archive</Button>
          <Button variant="outline">Report</Button>
        </ButtonGroup>
        <ButtonGroup aria-label="Publish">
          <Button>Publish</Button>
          <ButtonGroupSeparator />
          <Button size="icon" aria-label="Publish options">⌄</Button>
        </ButtonGroup>
      </ButtonGroup>,
    )
    await expectNoA11yViolations(container)
  })

  it("holds a field that fills the room, with a soft seam beside a soft button", async () => {
    const { container } = render(
      <ButtonGroup aria-label="Promo code" className="w-full">
        <Input aria-label="Code" />
        <ButtonGroupSeparator />
        <Button variant="soft">Apply</Button>
      </ButtonGroup>,
    )
    const group = screen.getByRole("group", { name: "Promo code" })
    expect(group).toHaveClass("[&>:is([data-slot=input],[data-slot=input-group])]:flex-1")
    // The field hands its resting ring to the group, except on hover and when invalid.
    expect(group.className).toContain(
      "[&:has(>[data-variant=soft])>:is([data-slot=input],[data-slot=input-group],[data-select-variant=soft]):not(:hover):not(:is([aria-invalid=true],:has([aria-invalid=true])))]:shadow-none",
    )
    const separator = container.querySelector("[data-slot=button-group-separator]")!
    const F = ":is([data-slot=input],[data-slot=input-group],[data-select-variant=soft])"
    const after = (a: string) =>
      `[&:is(${a}+*,${a}+input[aria-hidden=true]+*,${a}+[data-base-ui-focus-guard]+*+[data-base-ui-focus-guard]+input[aria-hidden=true]+*)]`
    expect(separator).toHaveClass(
      `${after(F)}:inset-ring-soft-ring`,
      // The field's own hover or invalid ring becomes the seam, never a 2px double line.
      `${after(`${F}:hover:not(:has([readonly]))`)}:inset-ring-0`,
      `${after(`${F}:is([aria-invalid=true],:has([aria-invalid=true]))`)}:inset-ring-0`,
    )
    await expectNoA11yViolations(container)
  })
})

describe("ButtonGroup, the behaviour list", () => {
  it("is one Tab stop per button, in order, and the group itself is never one", async () => {
    const user = userEvent.setup()
    render(<ButtonGroupDemo />)
    const buttons = screen.getAllByRole("button")
    for (const button of buttons) {
      await user.tab()
      expect(button).toHaveFocus()
    }
    expect(screen.getAllByRole("group")[0]).not.toHaveAttribute("tabindex")
  })

  it("keeps a disabled button in the Tab order", { tags: ["@enhancement"] }, async () => {
    const user = userEvent.setup()
    render(
      <ButtonGroup aria-label="Pages">
        <Button>Previous</Button>
        <Button disabled>Next</Button>
      </ButtonGroup>,
    )
    await user.tab()
    await user.tab()
    expect(screen.getByRole("button", { name: "Next" })).toHaveFocus()
  })

  it("warns in development when nothing names the group", { tags: ["@enhancement"] }, async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    render(
      <ButtonGroup>
        <Button>Left</Button>
      </ButtonGroup>,
    )
    await waitFor(() => expect(warn).toHaveBeenCalledWith(expect.stringContaining("YolkUI ButtonGroup: the group has no name"), expect.anything()))
    warn.mockRestore()
  })

  it("stays quiet for aria-label or aria-labelledby", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    render(
      <div>
        <ButtonGroup aria-label="Alignment">
          <Button>Left</Button>
        </ButtonGroup>
        <span id="zoom">Zoom</span>
        <ButtonGroup aria-labelledby="zoom">
          <Button>In</Button>
        </ButtonGroup>
        <ButtonGroupDemo />
      </div>,
    )
    await new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve, 0)))
    expect(warn).not.toHaveBeenCalledWith(expect.stringContaining("YolkUI ButtonGroup"), expect.anything())
    warn.mockRestore()
  })
})

