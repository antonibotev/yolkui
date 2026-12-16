import * as React from "react"
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { Toggle } from "@/components/ui/toggle"
import ToggleDemoExample from "@/components/examples/toggle-demo"
import ToggleDisabledExample from "@/components/examples/toggle-disabled"
import ToggleItemStateExample from "@/components/examples/toggle-item-state"
import ToggleSizesExample from "@/components/examples/toggle-sizes"
import { expectNoA11yViolations } from "./a11y"

function BoldIcon() {
  return <svg data-testid="icon" />
}

describe("Toggle", () => {
  it("is a button with aria-pressed, off by default", () => {
    render(<Toggle aria-label="Bold"><BoldIcon /></Toggle>)
    const toggle = screen.getByRole("button", { name: "Bold" })
    expect(toggle).toHaveAttribute("aria-pressed", "false")
    expect(toggle).toHaveAttribute("data-slot", "toggle")
    expect(toggle).toHaveAttribute("data-variant", "default")
    expect(toggle).toHaveAttribute("data-size", "default")
  })

  it("toggles on a click, Space and Enter, and reports each change", async () => {
    const user = userEvent.setup()
    const onPressedChange = vi.fn()
    render(<Toggle aria-label="Bold" onPressedChange={onPressedChange}><BoldIcon /></Toggle>)
    const toggle = screen.getByRole("button", { name: "Bold" })
    await user.click(toggle)
    expect(toggle).toHaveAttribute("aria-pressed", "true")
    expect(toggle).toHaveAttribute("data-pressed")
    await user.keyboard(" ")
    expect(toggle).toHaveAttribute("aria-pressed", "false")
    await user.keyboard("{Enter}")
    expect(toggle).toHaveAttribute("aria-pressed", "true")
    expect(onPressedChange.mock.calls.map(([pressed]) => pressed)).toEqual([true, false, true])
  })

  it("follows pressed when controlled", async () => {
    const user = userEvent.setup()
    function Controlled() {
      const [pressed, setPressed] = React.useState(true)
      return (
        <>
          <Toggle aria-label="Bold" pressed={pressed} onPressedChange={setPressed}><BoldIcon /></Toggle>
          <output>{pressed ? "on" : "off"}</output>
        </>
      )
    }
    render(<Controlled />)
    const toggle = screen.getByRole("button", { name: "Bold" })
    expect(toggle).toHaveAttribute("aria-pressed", "true")
    await user.click(toggle)
    expect(toggle).toHaveAttribute("aria-pressed", "false")
    expect(screen.getByText("off")).toBeInTheDocument()
  })

  it("stays focusable when disabled, and never changes", { tags: ["@enhancement"] }, async () => {
    const user = userEvent.setup()
    const onPressedChange = vi.fn()
    render(<Toggle aria-label="Bold" disabled onPressedChange={onPressedChange}><BoldIcon /></Toggle>)
    const toggle = screen.getByRole("button", { name: "Bold" })
    expect(toggle).toHaveAttribute("aria-disabled", "true")
    expect(toggle).toHaveAttribute("data-disabled")
    expect(toggle).not.toBeDisabled()
    await user.tab()
    expect(toggle).toHaveFocus()
    await user.keyboard(" ")
    await user.keyboard("{Enter}")
    await user.click(toggle)
    expect(toggle).toHaveAttribute("aria-pressed", "false")
    expect(onPressedChange).not.toHaveBeenCalled()
  })

  it("wraps bare text, so an icon beside it is first", () => {
    render(<Toggle><BoldIcon />Pin {3}</Toggle>)
    const toggle = screen.getByRole("button", { name: "Pin 3" })
    expect(toggle.children).toHaveLength(2)
    expect(toggle.firstElementChild).toBe(screen.getByTestId("icon"))
    expect(toggle.lastElementChild?.tagName).toBe("SPAN")
  })

  it("passes variant, size and shape on as data attributes", () => {
    render(<Toggle variant="outline" size="xs" shape="pill" aria-label="Bold"><BoldIcon /></Toggle>)
    const toggle = screen.getByRole("button", { name: "Bold" })
    expect(toggle).toHaveAttribute("data-variant", "outline")
    expect(toggle).toHaveAttribute("data-size", "xs")
    expect(toggle).toHaveAttribute("data-shape", "pill")
    expect(toggle.className).toContain("rounded-full")
  })

  it("warns in development when an icon-only toggle has no name", { tags: ["@enhancement"] }, async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    render(<Toggle><BoldIcon /></Toggle>)
    await waitFor(() => expect(warn).toHaveBeenCalledWith(expect.stringContaining("YolkUI Toggle: it has no name"), expect.anything()))
    warn.mockRestore()
  })

  it("does not warn when the toggle has text or a label", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    render(
      <>
        <Toggle>Pin</Toggle>
        <Toggle aria-label="Bold"><BoldIcon /></Toggle>
      </>,
    )
    await new Promise((resolve) => requestAnimationFrame(resolve))
    expect(warn).not.toHaveBeenCalled()
    warn.mockRestore()
  })

  it("the disabled example is described by its tooltip and stays inactive", async () => {
    const user = userEvent.setup()
    render(<ToggleDisabledExample />)
    const toggle = screen.getByRole("button", { name: "Lock layer" })
    expect(toggle).toHaveAccessibleDescription("Only the owner can lock layers")
    await user.click(toggle)
    expect(toggle).toHaveAttribute("aria-pressed", "false")
  })

  it("the item-state example keeps one name in both states", async () => {
    const user = userEvent.setup()
    render(<ToggleItemStateExample />)
    const bookmark = screen.getByRole("button", { name: "Bookmark" })
    expect(bookmark).toHaveAttribute("aria-pressed", "true")
    await user.click(bookmark)
    expect(bookmark).toHaveAttribute("aria-pressed", "false")
    expect(screen.getByRole("button", { name: "Bookmark" })).toBe(bookmark)
  })

  it("fill marks the toggle and fills its icon only while pressed", () => {
    render(
      <>
        <Toggle fill aria-label="Star"><BoldIcon /></Toggle>
        <Toggle aria-label="Bold"><BoldIcon /></Toggle>
      </>,
    )
    const star = screen.getByRole("button", { name: "Star" })
    expect(star).toHaveAttribute("data-fill")
    expect(star.className).toContain("data-pressed:[&_svg]:fill-current")
    const bold = screen.getByRole("button", { name: "Bold" })
    expect(bold).not.toHaveAttribute("data-fill")
    expect(bold.className).not.toContain("fill-current")
  })

  it("warns in development when ghost has no fill", { tags: ["@enhancement"] }, async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    const { rerender } = render(<Toggle variant="ghost" aria-label="Bookmark"><BoldIcon /></Toggle>)
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('variant="ghost" has no background'))
    warn.mockClear()
    rerender(<Toggle variant="ghost" fill aria-label="Bookmark"><BoldIcon /></Toggle>)
    expect(warn).not.toHaveBeenCalled()
    warn.mockRestore()
  })

  it("has no axe violations", async () => {
    const { container } = render(
      <>
        <ToggleDemoExample />
        <ToggleSizesExample />
        <ToggleItemStateExample />
        <ToggleDisabledExample />
      </>,
    )
    await expectNoA11yViolations(container)
  })

  it("keeps focus on itself after each press", async () => {
    const user = userEvent.setup()
    render(<Toggle aria-label="Bold"><BoldIcon /></Toggle>)
    const toggle = screen.getByRole("button", { name: "Bold" })
    toggle.focus()
    await user.keyboard(" ")
    await user.keyboard("{Enter}")
    expect(toggle).toHaveFocus()
  })
})
