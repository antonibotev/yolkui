import * as React from "react"
import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import DialogTabsExample from "@/components/examples/dialog-tabs"
import TabsDemo from "@/components/examples/tabs-demo"
import TabsDisabled from "@/components/examples/tabs-disabled"
import TabsFullWidth from "@/components/examples/tabs-full-width"
import TabsIcons from "@/components/examples/tabs-icons"
import TabsLine from "@/components/examples/tabs-line"
import TabsOverflow from "@/components/examples/tabs-overflow"
import TabsRtl from "@/components/examples/tabs-rtl"
import TabsSizes from "@/components/examples/tabs-sizes"
import TabsVertical from "@/components/examples/tabs-vertical"
import { expectNoA11yViolations } from "./a11y"

function Example(props: { size?: "xs" | "sm" | "default" | "lg"; shape?: "default" | "pill"; disabled?: boolean }) {
  return (
    <Tabs defaultValue="preview">
      <TabsList aria-label="Example" size={props.size} shape={props.shape}>
        <TabsTrigger value="preview">Preview</TabsTrigger>
        <TabsTrigger value="code" disabled={props.disabled}>
          Code
        </TabsTrigger>
      </TabsList>
      <TabsContent value="preview">Live example</TabsContent>
      <TabsContent value="code">Source</TabsContent>
    </Tabs>
  )
}

describe("Tabs", () => {
  it("shows the selected panel", () => {
    render(<Example />)
    expect(screen.getByRole("tablist", { name: "Example" })).toBeInTheDocument()
    expect(screen.getByRole("tab", { name: "Preview" })).toHaveAttribute("aria-selected", "true")
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Live example")
  })

  it("switches the panel on click", async () => {
    const user = userEvent.setup()
    render(<Example />)
    await user.click(screen.getByRole("tab", { name: "Code" }))
    expect(screen.getByRole("tab", { name: "Code" })).toHaveAttribute("aria-selected", "true")
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Source")
  })

  it("arrow keys switch the panel at once (activateOnFocus)", async () => {
    const user = userEvent.setup()
    render(<Example />)
    await user.tab()
    expect(screen.getByRole("tab", { name: "Preview" })).toHaveFocus()
    await user.keyboard("{ArrowRight}")
    expect(screen.getByRole("tab", { name: "Code" })).toHaveAttribute("aria-selected", "true")
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Source")
  })

  it("keeps a disabled tab focusable but inactive", () => {
    render(<Example disabled />)
    const tab = screen.getByRole("tab", { name: "Code" })
    expect(tab).toHaveAttribute("aria-disabled", "true")
    expect(tab).not.toHaveAttribute("disabled")
  })

  it("exposes size and shape", () => {
    render(<Example size="sm" shape="pill" />)
    const list = screen.getByRole("tablist", { name: "Example" })
    expect(list).toHaveAttribute("data-size", "sm")
    expect(list).toHaveClass("rounded-full", "[--tabs-h:--spacing(8)]")
  })

  it('exposes variant="line" on the list', () => {
    render(
      <Tabs defaultValue="a">
        <TabsList variant="line" aria-label="Line">
          <TabsTrigger value="a">A</TabsTrigger>
          <TabsTrigger value="b">B</TabsTrigger>
        </TabsList>
      </Tabs>,
    )
    const list = screen.getByRole("tablist", { name: "Line" })
    expect(list).toHaveAttribute("data-variant", "line")
    expect(list).toHaveClass("min-w-full", "rounded-none")
    expect(list).not.toHaveClass("bg-segment-track")
  })

  it('orientation="vertical" marks the list and moves with ArrowDown', async () => {
    const user = userEvent.setup()
    render(
      <Tabs orientation="vertical" defaultValue="a">
        <TabsList aria-label="Vertical">
          <TabsTrigger value="a">A</TabsTrigger>
          <TabsTrigger value="b">B</TabsTrigger>
        </TabsList>
        <TabsContent value="a">Panel A</TabsContent>
        <TabsContent value="b">Panel B</TabsContent>
      </Tabs>,
    )
    expect(screen.getByRole("tablist", { name: "Vertical" })).toHaveAttribute("aria-orientation", "vertical")
    await user.tab()
    await user.keyboard("{ArrowDown}")
    expect(screen.getByRole("tab", { name: "B" })).toHaveAttribute("aria-selected", "true")
    expect(screen.getByText("Panel B")).toBeVisible()
  })

  it("is a named tab list of tabs, each controlling a panel labelled by it", () => {
    render(<TabsDemo />)
    const list = screen.getByRole("tablist", { name: "Settings" })
    const tabs = within(list).getAllByRole("tab")
    expect(tabs.map((tab) => tab.getAttribute("aria-selected"))).toEqual(["true", "false", "false"])
    const panel = screen.getByRole("tabpanel")
    expect(tabs[0]).toHaveAttribute("aria-controls", panel.id)
    expect(panel).toHaveAccessibleName("Account")
  })

  it("Tab enters on the selected tab, then moves into the panel, which takes focus", async () => {
    const user = userEvent.setup()
    render(
      <>
        <button type="button">Before</button>
        <TabsDemo />
      </>,
    )
    await user.click(screen.getByRole("tab", { name: "Billing" }))
    screen.getByRole("button", { name: "Before" }).focus()
    await user.tab()
    expect(screen.getByRole("tab", { name: "Billing" })).toHaveFocus()
    await user.tab()
    expect(screen.getByRole("tabpanel")).toHaveFocus()
    expect(screen.getByRole("tabpanel")).toHaveAttribute("tabindex", "0")
  })

  it("the arrows wrap from the last tab to the first and back, opening each", async () => {
    const user = userEvent.setup()
    render(<TabsDemo />)
    await user.tab()
    await user.keyboard("{ArrowLeft}")
    expect(screen.getByRole("tab", { name: "Billing" })).toHaveFocus()
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Your plan")
    await user.keyboard("{ArrowRight}")
    expect(screen.getByRole("tab", { name: "Account" })).toHaveAttribute("aria-selected", "true")
  })

  it("loopFocus={false} stops the arrows at the ends", async () => {
    const user = userEvent.setup()
    render(
      <Tabs defaultValue="a">
        <TabsList aria-label="Example" loopFocus={false}>
          <TabsTrigger value="a">A</TabsTrigger>
          <TabsTrigger value="b">B</TabsTrigger>
        </TabsList>
      </Tabs>,
    )
    await user.tab()
    await user.keyboard("{ArrowLeft}")
    expect(screen.getByRole("tab", { name: "A" })).toHaveFocus()
    await user.keyboard("{ArrowRight}{ArrowRight}")
    expect(screen.getByRole("tab", { name: "B" })).toHaveFocus()
  })

  it("Home and End go to the first and last tab and open them", async () => {
    const user = userEvent.setup()
    render(<TabsDemo />)
    await user.tab()
    await user.keyboard("{End}")
    expect(screen.getByRole("tab", { name: "Billing" })).toHaveFocus()
    expect(screen.getByRole("tab", { name: "Billing" })).toHaveAttribute("aria-selected", "true")
    await user.keyboard("{Home}")
    expect(screen.getByRole("tab", { name: "Account" })).toHaveAttribute("aria-selected", "true")
  })

  it("with activateOnFocus off, the arrows only move focus and Space or Enter open the tab", async () => {
    const user = userEvent.setup()
    render(
      <Tabs defaultValue="a">
        <TabsList aria-label="Example" activateOnFocus={false}>
          <TabsTrigger value="a">A</TabsTrigger>
          <TabsTrigger value="b">B</TabsTrigger>
          <TabsTrigger value="c">C</TabsTrigger>
        </TabsList>
      </Tabs>,
    )
    await user.tab()
    await user.keyboard("{ArrowRight}")
    expect(screen.getByRole("tab", { name: "B" })).toHaveFocus()
    expect(screen.getByRole("tab", { name: "A" })).toHaveAttribute("aria-selected", "true")
    await user.keyboard(" ")
    expect(screen.getByRole("tab", { name: "B" })).toHaveAttribute("aria-selected", "true")
    await user.keyboard("{ArrowRight}{Enter}")
    expect(screen.getByRole("tab", { name: "C" })).toHaveAttribute("aria-selected", "true")
  })

  it("Up and Down do nothing in a horizontal list", async () => {
    const user = userEvent.setup()
    render(<TabsDemo />)
    await user.tab()
    await user.keyboard("{ArrowDown}{ArrowUp}")
    expect(screen.getByRole("tab", { name: "Account" })).toHaveFocus()
    expect(screen.getByRole("tab", { name: "Account" })).toHaveAttribute("aria-selected", "true")
  })

  it("a vertical list says so and moves with Down and Up, wrapping", async () => {
    const user = userEvent.setup()
    render(<TabsVertical />)
    const list = screen.getByRole("tablist", { name: "Settings sections" })
    expect(list).toHaveAttribute("aria-orientation", "vertical")
    const tabs = within(list).getAllByRole("tab")
    await user.tab()
    await user.keyboard("{ArrowUp}")
    expect(tabs.at(-1)).toHaveFocus()
    await user.keyboard("{ArrowDown}")
    expect(tabs[0]).toHaveFocus()
  })

  it("keepMounted keeps a hidden panel in the page, hidden", async () => {
    render(
      <Tabs defaultValue="a">
        <TabsList aria-label="Example">
          <TabsTrigger value="a">A</TabsTrigger>
          <TabsTrigger value="b">B</TabsTrigger>
        </TabsList>
        <TabsContent value="a">First</TabsContent>
        <TabsContent value="b" keepMounted>
          Second
        </TabsContent>
      </Tabs>,
    )
    const hidden = screen.getByText("Second")
    expect(hidden).not.toBeVisible()
    expect(screen.getAllByRole("tabpanel", { hidden: true })).toHaveLength(2)
  })

  it("the disabled example's tab is described by its tooltip and never opens", { tags: ["@enhancement"] }, async () => {
    const user = userEvent.setup()
    render(<TabsDisabled />)
    await user.tab()
    await user.keyboard("{ArrowRight}")
    const audit = screen.getByRole("tab", { name: "Audit log" })
    expect(audit).toHaveFocus()
    expect(await screen.findByRole("tooltip")).toHaveTextContent("Available on the Business plan")
    expect(audit).toHaveAccessibleDescription("Available on the Business plan")
    await user.keyboard(" ")
    expect(audit).toHaveAttribute("aria-selected", "false")
  })

  it("warns in development when the tab list has no name", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    render(
      <Tabs defaultValue="a">
        <TabsList>
          <TabsTrigger value="a">A</TabsTrigger>
        </TabsList>
      </Tabs>,
    )
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("YolkUI TabsList: it has no name"), expect.anything())
    warn.mockRestore()
  })

  it("every docs example names its tab list, so none warns", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    render(
      <>
        <TabsDemo />
        <TabsDisabled />
        <TabsFullWidth />
        <TabsIcons />
        <TabsLine />
        <TabsOverflow />
        <TabsRtl />
        <TabsSizes />
        <TabsVertical />
      </>,
    )
    for (const list of screen.getAllByRole("tablist")) expect(list).toHaveAccessibleName()
    expect(warn).not.toHaveBeenCalledWith(expect.stringContaining("YolkUI TabsList"), expect.anything())
    warn.mockRestore()
  })

  it("keeps a ref passed to the list", () => {
    const ref = React.createRef<HTMLDivElement>()
    render(
      <Tabs defaultValue="a">
        <TabsList aria-label="Example" ref={ref}>
          <TabsTrigger value="a">A</TabsTrigger>
        </TabsList>
      </Tabs>,
    )
    expect(ref.current).toHaveAttribute("role", "tablist")
  })

  it("has no axe violations in every example, after a change, and with the disabled tab's tooltip open", async () => {
    const user = userEvent.setup()
    const { container } = render(
      <>
        <Example />
        <TabsDemo />
        <TabsDisabled />
        <TabsFullWidth />
        <TabsIcons />
        <TabsLine />
        <TabsOverflow />
        <TabsRtl />
        <TabsSizes />
        <TabsVertical />
      </>,
    )
    await expectNoA11yViolations(container)
    await user.click(within(screen.getByRole("tablist", { name: "Settings" })).getByRole("tab", { name: "Billing" }))
    await expectNoA11yViolations(container)
    within(screen.getByRole("tablist", { name: "Workspace" })).getByRole("tab", { name: "Audit log" }).focus()
    const tip = await screen.findByRole("tooltip")
    await expectNoA11yViolations(container)
    await expectNoA11yViolations(tip)
  })

  describe("in a popup", () => {
    const panels = () => screen.getAllByRole("tabpanel", { hidden: true })

    it("keeps every panel in one cell in a Dialog, the hidden ones invisible and inert, so the dialog keeps the tallest one's height", async () => {
      const user = userEvent.setup()
      render(<DialogTabsExample />)
      await user.click(screen.getByRole("button", { name: "Settings" }))
      const dialog = await screen.findByRole("dialog", { name: "Settings" })
      const root = dialog.querySelector("[data-slot=tabs]")!
      expect(root).toHaveAttribute("data-in-popup")
      expect(root.className).toContain("data-in-popup:grid")
      expect(root.className).toContain("data-in-popup:[&>[data-slot=tabs-content]]:row-start-2")
      expect(panels()).toHaveLength(3)
      const check = (shown: string) => {
        for (const panel of panels()) {
          // Never the hidden attribute: it would take a panel out of the layout.
          expect(panel).not.toHaveAttribute("hidden")
          const isShown = panel.getAttribute("aria-labelledby") === screen.getByRole("tab", { name: shown }).id
          if (isShown) {
            expect(panel).not.toHaveAttribute("inert")
            expect(panel).not.toHaveAttribute("data-hidden")
          } else {
            expect(panel).toHaveAttribute("inert")
            expect(panel).toHaveAttribute("data-hidden")
            expect(panel.className).toContain("data-hidden:invisible")
          }
        }
      }
      check("Account")
      await user.click(within(dialog).getByRole("tab", { name: "Notifications" }))
      check("Notifications")
      expect(panels()).toHaveLength(3)
    })

    it("mounts only the selected panel on a page, so it fits its content", () => {
      render(<Example />)
      expect(screen.getByRole("tabpanel").closest("[data-slot=tabs]")).not.toHaveAttribute("data-in-popup")
      expect(panels()).toHaveLength(1)
    })

    it("has no axe violations in a Dialog with every panel mounted", async () => {
      const user = userEvent.setup()
      render(<DialogTabsExample />)
      await user.click(screen.getByRole("button", { name: "Settings" }))
      await expectNoA11yViolations(await screen.findByRole("dialog", { name: "Settings" }))
    })
  })
})
