import userEvent from "@testing-library/user-event"
import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { Button } from "@/components/ui/button"
import { Kbd, KbdGroup } from "@/components/ui/kbd"
import KbdButton from "@/components/examples/kbd-button"
import KbdDemo from "@/components/examples/kbd-demo"
import KbdGroupExample from "@/components/examples/kbd-group"
import KbdIcons from "@/components/examples/kbd-icons"
import KbdInputGroup from "@/components/examples/kbd-input-group"
import KbdRtl from "@/components/examples/kbd-rtl"
import KbdTooltip from "@/components/examples/kbd-tooltip"
import { expectNoA11yViolations } from "./a11y"

describe("Kbd", () => {
  it("is a kbd element with the key as its text", () => {
    render(<Kbd>Esc</Kbd>)
    const key = screen.getByText("Esc")
    expect(key.tagName).toBe("KBD")
    expect(key).toHaveAttribute("data-slot", "kbd")
  })

  it("is a 20px cap, at least as wide as tall, in the page's font", () => {
    render(<Kbd>K</Kbd>)
    expect(screen.getByText("K")).toHaveClass("h-5", "min-w-5", "rounded-sm", "px-1", "font-sans", "text-caption", "text-muted-foreground")
    expect(screen.getByText("K")).not.toHaveClass("font-mono")
  })

  it("fills and edges the cap from the text colour, so it holds on any surface", () => {
    render(<Kbd>K</Kbd>)
    expect(screen.getByText("K")).toHaveClass("bg-foreground/5", "inset-ring", "inset-ring-foreground/6", "dark:bg-foreground/7", "dark:inset-ring-foreground/8")
  })

  it("sizes an icon to 12px with the 1.5px line", () => {
    render(<Kbd>K</Kbd>)
    expect(screen.getByText("K")).toHaveClass("[&_svg:not([class*='size-'])]:size-3", "[&_svg:not([class*='size-'])]:[stroke-width:3]")
  })

  it("turns light in a tooltip and into plain text in a button", () => {
    render(<Kbd>K</Kbd>)
    expect(screen.getByText("K")).toHaveClass(
      "in-data-[slot=tooltip-content]:bg-background/15",
      "in-data-[slot=tooltip-content]:text-background",
      "in-data-[slot=button]:bg-transparent",
      "in-data-[slot=button]:text-current",
      "in-data-[slot=button]:inset-ring-0",
      "in-data-[slot=button]:px-0",
    )
  })

  it("keeps a border in forced colors", () => {
    render(<Kbd>K</Kbd>)
    expect(screen.getByText("K")).toHaveClass("forced-colors:border", "forced-colors:border-[CanvasText]")
  })

  it("merges a className over its own and passes other props", () => {
    render(
      <Kbd className="rounded-full px-1.5" id="escape-key">
        Esc
      </Kbd>,
    )
    const key = screen.getByText("Esc")
    expect(key).toHaveClass("rounded-full", "px-1.5", "h-5")
    expect(key).not.toHaveClass("rounded-sm", "px-1")
    expect(key).toHaveAttribute("id", "escape-key")
  })

  it("is part of a button's name", () => {
    render(
      <Button>
        Accept <Kbd>Enter</Kbd>
      </Button>,
    )
    // jsdom's name joins the label and the key with no space; a browser puts one
    // between the two flex items.
    expect(screen.getByRole("button", { name: /^Accept ?Enter$/ })).toBeInTheDocument()
  })
})

describe("Kbd, plain", () => {
  it("drops the cap and keeps the text", () => {
    render(<Kbd variant="plain">F2</Kbd>)
    const key = screen.getByText("F2")
    expect(key).toHaveAttribute("data-variant", "plain")
    expect(key).toHaveClass("h-5", "text-muted-foreground")
    expect(key.className).not.toMatch(/(^|\s|:)(bg-|inset-ring|px-|min-w-|border)/)
  })
})

describe("KbdGroup", () => {
  it("is a kbd around its keys, on one line", () => {
    render(
      <KbdGroup data-testid="group">
        <Kbd>Ctrl</Kbd>
        <Kbd>K</Kbd>
      </KbdGroup>,
    )
    const group = screen.getByTestId("group")
    expect(group.tagName).toBe("KBD")
    expect(group).toHaveAttribute("data-slot", "kbd-group")
    expect(group).toHaveClass("inline-flex", "items-center", "gap-1")
    expect(group.querySelectorAll("kbd[data-slot=kbd]")).toHaveLength(2)
  })

  it("merges a className and passes other props", () => {
    render(
      <KbdGroup data-testid="group" className="gap-0.5" dir="ltr">
        <Kbd>G</Kbd>
      </KbdGroup>,
    )
    expect(screen.getByTestId("group")).toHaveClass("gap-0.5", "inline-flex")
    expect(screen.getByTestId("group")).not.toHaveClass("gap-1")
    expect(screen.getByTestId("group")).toHaveAttribute("dir", "ltr")
  })
})

describe("Kbd examples", () => {
  it("the demo gives every symbol a word for a screen reader", () => {
    const { container } = render(<KbdDemo />)
    for (const word of ["Command", "Shift", "Option", "Control"]) expect(screen.getByText(word)).toHaveClass("sr-only")
    for (const symbol of ["⌘", "⇧", "⌥", "⌃"]) expect(screen.getByText(symbol)).toHaveAttribute("aria-hidden", "true")
    expect(container.querySelectorAll("[data-slot=kbd-group]")).toHaveLength(2)
  })

  it("the group example writes two shortcuts in a sentence", () => {
    const { container } = render(<KbdGroupExample />)
    expect(container.querySelector("p")).toHaveTextContent("Press Ctrl+K to open search, then GS to go to Settings.")
  })

  it("the icons example names each icon key", () => {
    const { container } = render(<KbdIcons />)
    for (const word of ["Up", "Down", "Enter"]) expect(screen.getByText(word)).toHaveClass("sr-only")
    for (const icon of container.querySelectorAll("kbd svg")) expect(icon).toHaveAttribute("aria-hidden", "true")
  })

  it("the button example reads each key in its button's name", () => {
    render(<KbdButton />)
    expect(screen.getByRole("button", { name: /^Accept ?Enter$/ })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: /^Cancel ?Esc$/ })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: /^Send ?Command Enter$/ })).toBeInTheDocument()
  })

  it("the tooltip example shows the keys with the name on focus", async () => {
    const user = userEvent.setup()
    render(<KbdTooltip />)
    await user.tab()
    const tooltip = await screen.findByRole("tooltip")
    expect(tooltip).toHaveTextContent("BoldCtrlB")
    expect(tooltip.querySelectorAll("kbd[data-slot=kbd]")).toHaveLength(2)
    expect(screen.getByRole("button", { name: "Bold" })).toHaveAccessibleDescription(/Bold/)
  })

  it("the input group example tells a screen reader the same keys", () => {
    render(<KbdInputGroup />)
    expect(screen.getByRole("searchbox", { name: "Search" })).toHaveAttribute("aria-keyshortcuts", "Control+K")
  })

  it("the right-to-left example keeps the keys left to right in Arabic text", () => {
    const { container } = render(<KbdRtl />)
    expect(container.firstElementChild).toHaveAttribute("dir", "rtl")
    expect(container.firstElementChild).toHaveAttribute("lang", "ar")
    expect(container.querySelector("[data-slot=kbd-group]")).toHaveAttribute("dir", "ltr")
  })

  it.each([
    ["demo", KbdDemo],
    ["group", KbdGroupExample],
    ["icons", KbdIcons],
    ["button", KbdButton],
    ["tooltip", KbdTooltip],
    ["input group", KbdInputGroup],
    ["right to left", KbdRtl],
  ])("the %s example has no axe violations", async (_name, Example) => {
    const { container } = render(<Example />)
    await expectNoA11yViolations(container)
  })
})
