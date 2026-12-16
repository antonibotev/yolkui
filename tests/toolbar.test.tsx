import * as React from "react"
import { act, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import {
  Toolbar,
  ToolbarButton,
  ToolbarGroup,
  ToolbarLink,
  ToolbarSeparator,
  ToolbarToggle,
  ToolbarToggleGroup,
  ToolbarToggleItem,
} from "@/components/ui/toolbar"
import ToolbarDemoExample from "@/components/examples/toolbar-demo"
import ToolbarVariantsExample from "@/components/examples/toolbar-variants"
import ToolbarVerticalExample from "@/components/examples/toolbar-vertical"
import ToolbarDisabledExample from "@/components/examples/toolbar-disabled"
import { expectNoA11yViolations } from "./a11y"

const button = (name: string) => screen.getByRole("button", { name })

describe("Toolbar", () => {
  it("is a named toolbar holding groups, buttons and separators", () => {
    render(<ToolbarDemoExample />)
    const toolbar = screen.getByRole("toolbar", { name: "Text formatting" })
    expect(toolbar).toHaveAttribute("data-slot", "toolbar")
    expect(toolbar).toHaveAttribute("data-variant", "ghost")
    expect(toolbar).toHaveAttribute("aria-orientation", "horizontal")
    expect(screen.getByRole("group", { name: "Style" })).toBeInTheDocument()
    expect(screen.getByRole("group", { name: "Alignment" })).toBeInTheDocument()
    const separators = screen.getAllByRole("separator")
    expect(separators).toHaveLength(2)
    // A horizontal toolbar has vertical separators.
    expect(separators[0]).toHaveAttribute("aria-orientation", "vertical")
    expect(button("Bold")).toHaveAttribute("aria-pressed", "true")
    expect(button("Comment")).toHaveAttribute("data-slot", "toolbar-button")
  })

  it("is one tab stop, with the arrow keys across every item, groups included", async () => {
    const user = userEvent.setup()
    render(
      <>
        <ToolbarDemoExample />
        <button type="button">After</button>
      </>,
    )
    await user.tab()
    expect(button("Bold")).toHaveFocus()
    const order = ["Italic", "Underline", "Align left", "Align center", "Align right", "Insert link", "Comment"]
    for (const name of order) {
      await user.keyboard("{ArrowRight}")
      expect(button(name)).toHaveFocus()
    }
    // Loops back to the start.
    await user.keyboard("{ArrowRight}")
    expect(button("Bold")).toHaveFocus()
    await user.keyboard("{ArrowLeft}")
    expect(button("Comment")).toHaveFocus()
    await user.tab()
    expect(button("After")).toHaveFocus()
  })

  it("toggle groups keep their own values", async () => {
    const user = userEvent.setup()
    render(<ToolbarDemoExample />)
    await user.click(button("Italic"))
    expect(button("Bold")).toHaveAttribute("aria-pressed", "true")
    expect(button("Italic")).toHaveAttribute("aria-pressed", "true")
    await user.click(button("Align right"))
    expect(button("Align left")).toHaveAttribute("aria-pressed", "false")
    expect(button("Align right")).toHaveAttribute("aria-pressed", "true")
  })

  it("passes its size to every item; size=\"icon\" is that size's square", () => {
    render(
      <Toolbar size="sm" aria-label="Formatting">
        <ToolbarToggle aria-label="Bold">B</ToolbarToggle>
        <ToolbarToggleGroup aria-label="Alignment">
          <ToolbarToggleItem value="left" aria-label="Align left">L</ToolbarToggleItem>
        </ToolbarToggleGroup>
        <ToolbarSeparator />
        <ToolbarButton size="icon" aria-label="Insert link">K</ToolbarButton>
        <ToolbarButton>Comment</ToolbarButton>
        <ToolbarButton size="lg">Share</ToolbarButton>
      </Toolbar>,
    )
    expect(button("Bold")).toHaveAttribute("data-size", "sm")
    expect(button("Align left")).toHaveAttribute("data-size", "sm")
    expect(button("Insert link")).toHaveAttribute("data-size", "icon-sm")
    expect(button("Comment")).toHaveAttribute("data-size", "sm")
    // A size given on the item wins.
    expect(button("Share")).toHaveAttribute("data-size", "lg")
  })

  it("a ghost button rests at the toggle's muted colour; other variants keep theirs", () => {
    render(
      <Toolbar aria-label="Actions">
        <ToolbarButton>Comment</ToolbarButton>
        <ToolbarButton variant="outline">Share</ToolbarButton>
      </Toolbar>,
    )
    expect(button("Comment")).toHaveClass("text-muted-foreground")
    expect(button("Comment").className).not.toMatch(/(^|\s)text-foreground\/75(\s|$)/)
    expect(button("Comment")).toHaveClass("not-aria-disabled:hover:text-foreground")
    expect(button("Share")).not.toHaveClass("text-muted-foreground")
  })

  it("vertical: up and down arrows, horizontal separators", async () => {
    const user = userEvent.setup()
    render(<ToolbarVerticalExample />)
    const toolbar = screen.getByRole("toolbar", { name: "Canvas tools" })
    expect(toolbar).toHaveAttribute("aria-orientation", "vertical")
    expect(screen.getByRole("separator")).toHaveAttribute("aria-orientation", "horizontal")
    await user.tab()
    expect(button("Select")).toHaveFocus()
    await user.keyboard("{ArrowDown}")
    expect(button("Hand")).toHaveFocus()
    await user.keyboard("{ArrowUp}{ArrowUp}")
    expect(button("Undo")).toHaveFocus()
  })

  it("a disabled item stays in the arrow order but does nothing", async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    const onPressedChange = vi.fn()
    render(
      <Toolbar aria-label="Editing">
        <ToolbarToggle aria-label="Bold">B</ToolbarToggle>
        <ToolbarToggle aria-label="Italic" disabled onPressedChange={onPressedChange}>I</ToolbarToggle>
        <ToolbarButton disabled onClick={onClick}>Rewrite</ToolbarButton>
      </Toolbar>,
    )
    await user.tab()
    await user.keyboard("{ArrowRight}")
    expect(button("Italic")).toHaveFocus()
    expect(button("Italic")).toHaveAttribute("aria-disabled", "true")
    await user.keyboard(" ")
    expect(button("Italic")).toHaveAttribute("aria-pressed", "false")
    expect(onPressedChange).not.toHaveBeenCalled()
    await user.keyboard("{ArrowRight}")
    expect(button("Rewrite")).toHaveFocus()
    expect(button("Rewrite")).toHaveAttribute("aria-disabled", "true")
    await user.click(button("Rewrite"))
    expect(onClick).not.toHaveBeenCalled()
  })

  it("a disabled toolbar keeps every item focusable and unchanged", async () => {
    const user = userEvent.setup()
    render(
      <Toolbar aria-label="Formatting" disabled>
        <ToolbarToggleGroup aria-label="Style">
          <ToolbarToggleItem value="bold" aria-label="Bold">B</ToolbarToggleItem>
        </ToolbarToggleGroup>
        <ToolbarButton>Comment</ToolbarButton>
      </Toolbar>,
    )
    expect(screen.getByRole("toolbar")).toHaveAttribute("aria-disabled", "true")
    for (const name of ["Bold", "Comment"]) {
      expect(button(name)).not.toBeDisabled()
      expect(button(name)).toHaveAttribute("aria-disabled", "true")
    }
    await user.tab()
    expect(button("Bold")).toHaveFocus()
    await user.keyboard(" ")
    expect(button("Bold")).toHaveAttribute("aria-pressed", "false")
    await user.keyboard("{ArrowRight}")
    expect(button("Comment")).toHaveFocus()
  })

  it("Home and End go to the first and last item", async () => {
    const user = userEvent.setup()
    render(<ToolbarDemoExample />)
    await user.tab()
    await user.keyboard("{End}")
    expect(button("Comment")).toHaveFocus()
    await user.keyboard("{Home}")
    expect(button("Bold")).toHaveFocus()
    // Base UI's roving focus follows: the next arrow starts from where Home left it.
    await user.keyboard("{End}{ArrowLeft}")
    expect(button("Insert link")).toHaveFocus()
  })

  it("Tab enters on the first item that is not disabled", async () => {
    const user = userEvent.setup()
    render(
      <Toolbar aria-label="Editing">
        <ToolbarToggle aria-label="Bold" disabled>B</ToolbarToggle>
        <ToolbarToggle aria-label="Italic">I</ToolbarToggle>
      </Toolbar>,
    )
    await user.tab()
    expect(button("Italic")).toHaveFocus()
    await user.keyboard("{ArrowLeft}")
    expect(button("Bold")).toHaveFocus()
  })

  it("a click on a disabled item never sends focus to another item", { tags: ["@enhancement"] }, async () => {
    const user = userEvent.setup()
    render(
      <Toolbar aria-label="Editing">
        <ToolbarToggle aria-label="Bold" disabled>B</ToolbarToggle>
        <ToolbarToggle aria-label="Italic">I</ToolbarToggle>
      </Toolbar>,
    )
    await user.click(button("Bold"))
    expect(button("Italic")).not.toHaveFocus()
    expect(button("Bold")).toHaveAttribute("aria-pressed", "false")
  })

  it("Tab comes back to the item focused last", async () => {
    const user = userEvent.setup()
    render(
      <>
        <ToolbarDemoExample />
        <button type="button">After</button>
      </>,
    )
    await user.tab()
    await user.keyboard("{ArrowRight}{ArrowRight}{ArrowRight}")
    await user.tab()
    expect(button("After")).toHaveFocus()
    await user.tab({ shift: true })
    expect(button("Align left")).toHaveFocus()
  })

  it("Home and End work from a disabled item too", async () => {
    const user = userEvent.setup()
    render(
      <Toolbar aria-label="Editing">
        <ToolbarToggle aria-label="Bold">B</ToolbarToggle>
        <ToolbarToggle aria-label="Italic" disabled>I</ToolbarToggle>
        <ToolbarButton>Comment</ToolbarButton>
      </Toolbar>,
    )
    await user.tab()
    await user.keyboard("{ArrowRight}")
    expect(button("Italic")).toHaveFocus()
    await user.keyboard("{End}")
    expect(button("Comment")).toHaveFocus()
    await user.keyboard("{ArrowLeft}{Home}")
    expect(button("Bold")).toHaveFocus()
  })

  it("loopFocus={false} stops the arrows at the ends", async () => {
    const user = userEvent.setup()
    render(
      <Toolbar aria-label="Editing" loopFocus={false}>
        <ToolbarToggle aria-label="Bold">B</ToolbarToggle>
        <ToolbarButton>Comment</ToolbarButton>
      </Toolbar>,
    )
    await user.tab()
    await user.keyboard("{ArrowLeft}")
    expect(button("Bold")).toHaveFocus()
    await user.keyboard("{ArrowRight}{ArrowRight}")
    expect(button("Comment")).toHaveFocus()
  })

  it("a link joins the arrow order, styled as the toolbar's ghost button", async () => {
    const user = userEvent.setup()
    render(
      <Toolbar size="sm" aria-label="Document">
        <ToolbarButton>Comment</ToolbarButton>
        <ToolbarLink href="/help">Help</ToolbarLink>
        <ToolbarLink href="/share" size="icon" aria-label="Share">S</ToolbarLink>
      </Toolbar>,
    )
    const help = screen.getByRole("link", { name: "Help" })
    expect(help).toHaveAttribute("href", "/help")
    expect(help).toHaveAttribute("data-size", "sm")
    expect(help).toHaveClass("text-muted-foreground")
    expect(screen.getByRole("link", { name: "Share" })).toHaveAttribute("data-size", "icon-sm")
    await user.tab()
    expect(button("Comment")).toHaveFocus()
    await user.keyboard("{ArrowRight}")
    expect(help).toHaveFocus()
    await user.keyboard("{ArrowRight}")
    expect(screen.getByRole("link", { name: "Share" })).toHaveFocus()
  })

  it("a toggle group takes the toolbar's orientation", () => {
    render(<ToolbarVerticalExample />)
    expect(screen.getByRole("group", { name: "Tool" })).toHaveAttribute("data-orientation", "vertical")
  })

  it("never wraps: a horizontal toolbar scrolls sideways in its scroller, with a fade", () => {
    render(
      <>
        <ToolbarDemoExample />
        <ToolbarVerticalExample />
      </>,
    )
    const toolbar = screen.getByRole("toolbar", { name: "Text formatting" })
    expect(toolbar.className).not.toMatch(/flex-wrap/)
    expect(toolbar).toHaveClass("w-max")
    const scroller = toolbar.parentElement!
    expect(scroller).toHaveAttribute("data-slot", "toolbar-scroller")
    expect(scroller).toHaveAttribute("data-orientation", "horizontal")
    expect(scroller).toHaveClass("data-[orientation=horizontal]:overflow-x-auto", "data-[orientation=horizontal]:max-w-[calc(100%+--spacing(2))]")
    expect(scroller).toHaveAttribute("data-fade", "none")
    // Pretend the items are twice the width of the scroller.
    Object.defineProperty(scroller, "scrollWidth", { configurable: true, value: 600 })
    Object.defineProperty(scroller, "clientWidth", { configurable: true, value: 300 })
    act(() => {
      scroller.scrollLeft = 0
      scroller.dispatchEvent(new Event("scroll"))
    })
    expect(scroller).toHaveAttribute("data-fade", "right")
    act(() => {
      scroller.scrollLeft = 150
      scroller.dispatchEvent(new Event("scroll"))
    })
    expect(scroller).toHaveAttribute("data-fade", "both")
    act(() => {
      scroller.scrollLeft = 300
      scroller.dispatchEvent(new Event("scroll"))
    })
    expect(scroller).toHaveAttribute("data-fade", "left")
  })

  it("a vertical toolbar scrolls up and down in its scroller, with a fade at top and bottom", () => {
    render(<ToolbarVerticalExample />)
    const scroller = screen.getByRole("toolbar", { name: "Canvas tools" }).parentElement!
    expect(scroller).toHaveAttribute("data-slot", "toolbar-scroller")
    expect(scroller).toHaveAttribute("data-orientation", "vertical")
    expect(scroller).toHaveClass("data-[orientation=vertical]:overflow-y-auto", "data-[orientation=vertical]:max-h-[calc(100%+--spacing(2))]")
    expect(scroller).toHaveAttribute("data-fade", "none")
    Object.defineProperty(scroller, "scrollHeight", { configurable: true, value: 400 })
    Object.defineProperty(scroller, "clientHeight", { configurable: true, value: 200 })
    const at = (top: number) =>
      act(() => {
        scroller.scrollTop = top
        scroller.dispatchEvent(new Event("scroll"))
      })
    at(0)
    expect(scroller).toHaveAttribute("data-fade", "bottom")
    at(100)
    expect(scroller).toHaveAttribute("data-fade", "both")
    at(200)
    expect(scroller).toHaveAttribute("data-fade", "top")
  })

  it("Toolbar, Group and Separator accept Base UI's className function", () => {
    render(
      <Toolbar aria-label="Formatting" className={(state) => `toolbar-${state.orientation}`}>
        <ToolbarGroup className={(state) => `group-${state.orientation}`}>
          <ToolbarButton>Comment</ToolbarButton>
        </ToolbarGroup>
        <ToolbarSeparator className={() => "custom-separator"} />
      </Toolbar>,
    )
    expect(screen.getByRole("toolbar")).toHaveClass("w-max")
    expect(button("Comment").closest("[data-slot=toolbar-group]")).toHaveClass("group-horizontal", "flex")
    expect(screen.getByRole("separator")).toHaveClass("custom-separator", "shrink-0")
    expect(screen.getByRole("toolbar")).toHaveClass("toolbar-horizontal")
  })

  it("a toggle group inside a toolbar needs no name of its own", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    render(
      <Toolbar aria-label="Formatting">
        <ToolbarToggleGroup>
          <ToolbarToggleItem value="bold" aria-label="Bold">B</ToolbarToggleItem>
        </ToolbarToggleGroup>
      </Toolbar>,
    )
    expect(warn.mock.calls.some(([message]) => String(message).includes("ToggleGroup"))).toBe(false)
    warn.mockRestore()
  })

  it("the disabled example's tooltip describes the button", async () => {
    render(<ToolbarDisabledExample />)
    const rewrite = button("Rewrite")
    expect(rewrite).toHaveAttribute("aria-disabled", "true")
    expect(rewrite).toHaveAccessibleDescription("Select some text first")
  })

  it("warns in development when it has no name", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    render(
      <Toolbar>
        <ToolbarButton>Comment</ToolbarButton>
      </Toolbar>,
    )
    expect(warn.mock.calls.some(([message]) => String(message).includes("YolkUI Toolbar: it has no name"))).toBe(true)
    warn.mockRestore()
  })

  it("has no axe violations at rest, with every toggle switched, and with the disabled button's tooltip open", async () => {
    const user = userEvent.setup()
    const { container } = render(
      <>
        <ToolbarDemoExample />
        <ToolbarVariantsExample />
        <ToolbarVerticalExample />
        <ToolbarDisabledExample />
      </>,
    )
    await expectNoA11yViolations(container)
    for (const item of container.querySelectorAll<HTMLElement>("[aria-pressed]:not([aria-disabled=true])")) await user.click(item)
    await expectNoA11yViolations(container)
    button("Rewrite").focus()
    const tip = await screen.findByRole("tooltip")
    await expectNoA11yViolations(container)
    await expectNoA11yViolations(tip)
  })
})
