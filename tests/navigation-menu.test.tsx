import * as React from "react"
import { render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import NavigationMenuDemo from "@/components/examples/navigation-menu-demo"
import NavigationMenuDisabled from "@/components/examples/navigation-menu-disabled"
import NavigationMenuIcons from "@/components/examples/navigation-menu-icons"
import NavigationMenuInline from "@/components/examples/navigation-menu-inline"
import NavigationMenuNested from "@/components/examples/navigation-menu-nested"
import NavigationMenuPhone from "@/components/examples/navigation-menu-phone"
import NavigationMenuRouter from "@/components/examples/navigation-menu-router"
import NavigationMenuRtl from "@/components/examples/navigation-menu-rtl"
import NavigationMenuSizes from "@/components/examples/navigation-menu-sizes"
import NavigationMenuVertical from "@/components/examples/navigation-menu-vertical"
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuIndicator,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu"
import { expectNoA11yViolations } from "./a11y"

describe("Navigation Menu", () => {
  it("is a nav landmark named Main, holding a list of triggers and links", () => {
    render(<NavigationMenuDemo />)
    const nav = screen.getByRole("navigation", { name: "Main" })
    expect(nav).toHaveAttribute("data-slot", "navigation-menu")
    expect(nav).toHaveAttribute("data-size", "default")
    expect(nav).toHaveAttribute("data-orientation", "horizontal")
    const list = within(nav).getByRole("list")
    expect(list).toHaveAttribute("data-slot", "navigation-menu-list")
    // 8 between the items, so two filled ones side by side stay two shapes.
    expect(list).toHaveClass("gap-2", "flex-wrap")
    expect(within(list).getAllByRole("listitem")).toHaveLength(4)
    // No menu roles: it is site navigation, read as buttons and links.
    expect(screen.queryByRole("menu")).toBeNull()
    expect(screen.queryByRole("menubar")).toBeNull()
    expect(within(nav).getByRole("button", { name: "Product" })).toHaveAttribute("data-slot", "navigation-menu-trigger")
    expect(within(nav).getByRole("link", { name: "Docs" })).toHaveAttribute("data-slot", "navigation-menu-link")
  })

  it("takes another name, and none of its own beside aria-labelledby", () => {
    render(
      <>
        <NavigationMenuIcons />
        <h2 id="footer-nav">Footer</h2>
        <NavigationMenu aria-labelledby="footer-nav">
          <NavigationMenuList>
            <NavigationMenuItem>
              <NavigationMenuLink href="#terms">Terms</NavigationMenuLink>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>
      </>,
    )
    expect(screen.getByRole("navigation", { name: "Secondary" })).toBeInTheDocument()
    const footer = screen.getByRole("navigation", { name: "Footer" })
    expect(footer).not.toHaveAttribute("aria-label")
  })

  it("opens a panel on a click; the trigger says expanded and stays lit", async () => {
    const user = userEvent.setup()
    render(<NavigationMenuDemo />)
    const trigger = screen.getByRole("button", { name: "Product" })
    expect(trigger).toHaveAttribute("aria-expanded", "false")
    expect(screen.queryByRole("link", { name: /Analytics/ })).toBeNull()

    await user.click(trigger)
    expect(trigger).toHaveAttribute("aria-expanded", "true")
    expect(trigger).toHaveAttribute("data-popup-open")
    expect(trigger).toHaveClass("aria-expanded:bg-accent")
    const link = await screen.findByRole("link", { name: /Analytics/ })
    expect(link).toHaveAttribute("href", "#analytics")
    // The panel is our menu surface, in a portal, with the content inside its viewport.
    const popup = document.querySelector("[data-slot=navigation-menu-popup]")!
    // The panel is a landmark of its own (it is portaled out of the menu's), named
    // by the trigger that opened it.
    expect(popup.tagName).toBe("NAV")
    expect(screen.getByRole("navigation", { name: "Product" })).toBe(popup)
    expect(popup).toHaveClass("rounded-lg", "bg-popover", "ring-1", "ring-hairline", "shadow-(--popover-shadow)")
    expect(popup.contains(link)).toBe(true)
    expect(link.closest("[data-slot=navigation-menu-viewport]")).not.toBeNull()
    expect(link.closest("[data-slot=navigation-menu-content]")).toHaveClass("p-1")
    // Left to right, the panel sets no direction of its own.
    expect(popup.parentElement).not.toHaveAttribute("dir")
  })

  it("serves every item from one panel", async () => {
    const user = userEvent.setup()
    render(<NavigationMenuDemo />)
    await user.click(screen.getByRole("button", { name: "Product" }))
    await screen.findByRole("link", { name: /Analytics/ })
    // The pointer moving onto the next item is enough (a click right after it would
    // toggle the panel it has just opened).
    await user.hover(screen.getByRole("button", { name: "Solutions" }))
    await screen.findByRole("link", { name: /For startups/ })
    expect(screen.getByRole("button", { name: "Solutions" })).toHaveAttribute("aria-expanded", "true")
    expect(screen.getByRole("button", { name: "Product" })).toHaveAttribute("aria-expanded", "false")
    // The one panel is renamed with the item it now serves.
    expect(screen.getByRole("navigation", { name: "Solutions" })).toHaveAttribute("data-slot", "navigation-menu-popup")
    expect(document.querySelectorAll("[data-slot=navigation-menu-popup]")).toHaveLength(1)
  })

  it("opens with ArrowDown and closes with Escape, focus back on the trigger", { tags: ["@enhancement"] }, async () => {
    const user = userEvent.setup()
    render(<NavigationMenuDemo />)
    const trigger = screen.getByRole("button", { name: "Product" })
    await user.tab()
    expect(trigger).toHaveFocus()
    await user.keyboard("{ArrowDown}")
    await screen.findByRole("link", { name: /Analytics/ })
    expect(trigger).toHaveAttribute("aria-expanded", "true")
    await user.keyboard("{Escape}")
    await waitFor(() => expect(trigger).toHaveAttribute("aria-expanded", "false"))
    expect(trigger).toHaveFocus()
  })

  it("moves along the row with the arrow keys", { tags: ["@enhancement"] }, async () => {
    const user = userEvent.setup()
    render(<NavigationMenuDemo />)
    await user.tab()
    expect(screen.getByRole("button", { name: "Product" })).toHaveFocus()
    await user.keyboard("{ArrowRight}")
    expect(screen.getByRole("button", { name: "Solutions" })).toHaveFocus()
    await user.keyboard("{ArrowRight}")
    expect(screen.getByRole("link", { name: "Pricing" })).toHaveFocus()
  })

  it("marks the current page: aria-current and the fill, not a colour alone", { tags: ["@enhancement"] }, () => {
    render(<NavigationMenuDemo />)
    const current = screen.getByRole("link", { name: "Pricing" })
    expect(current).toHaveAttribute("aria-current", "page")
    expect(current).toHaveAttribute("data-active")
    expect(current).toHaveClass("data-active:bg-accent", "forced-colors:data-active:bg-[Highlight]!")
    const other = screen.getByRole("link", { name: "Docs" })
    expect(other).not.toHaveAttribute("aria-current")
    expect(other).not.toHaveAttribute("data-active")
  })

  it("draws a link in the row as an item and a link in a panel as a row of it", async () => {
    const user = userEvent.setup()
    render(<NavigationMenuDemo />)
    const inRow = screen.getByRole("link", { name: "Docs" })
    expect(inRow).toHaveClass("h-9", "px-4", "rounded-lg", "text-label")
    await user.click(screen.getByRole("button", { name: "Product" }))
    const inPanel = await screen.findByRole("link", { name: /Analytics/ })
    expect(inPanel).toHaveClass("flex-col", "rounded-sm", "p-2", "not-aria-disabled:hover:bg-accent")
    expect(inPanel).not.toHaveClass("h-9")
  })

  it("gives the trigger less padding at the chevron's side, and the chevron turns while open", async () => {
    const user = userEvent.setup()
    render(<NavigationMenuDemo />)
    const trigger = screen.getByRole("button", { name: "Product" })
    expect(trigger).toHaveClass("h-9", "gap-2", "px-4", "has-[>svg:last-child]:pe-3")
    // The label is an element, so the chevron is the last child and not also the first.
    expect(trigger.children).toHaveLength(2)
    expect(trigger.firstElementChild!.tagName).toBe("SPAN")
    const chevron = trigger.lastElementChild!
    expect(chevron.tagName).toBe("svg")
    expect(chevron).toHaveAttribute("aria-hidden", "true")
    expect(chevron).toHaveAttribute("stroke-width", "2.25") // 1.5px at 16 on the 24 grid
    expect(chevron.getAttribute("class")).toContain("group-aria-expanded/navigation-menu-trigger:rotate-180")
    await user.click(trigger)
    expect(trigger).toHaveAttribute("data-popup-open")
  })

  it("takes Button's four sizes", () => {
    render(<NavigationMenuSizes />)
    const heights = { xs: "h-7", sm: "h-8", default: "h-9", lg: "h-10" }
    for (const [size, height] of Object.entries(heights)) {
      const nav = screen.getByRole("navigation", { name: `Size ${size}` })
      expect(nav).toHaveAttribute("data-size", size)
      expect(within(nav).getByRole("button", { name: "Product" })).toHaveClass(height)
      expect(within(nav).getByRole("link", { name: "Pricing" })).toHaveClass(height)
    }
    expect(navigationMenuTriggerStyle()).toContain("h-9")
    expect(navigationMenuTriggerStyle({ size: "sm" })).toContain("h-8")
  })

  it("closes when a link in the panel is clicked, unless told to stay", { tags: ["@enhancement"] }, async () => {
    const user = userEvent.setup()
    render(
      <NavigationMenu>
        <NavigationMenuList>
          <NavigationMenuItem>
            <NavigationMenuTrigger>Product</NavigationMenuTrigger>
            <NavigationMenuContent>
              <NavigationMenuLink href="#a" onClick={(event) => event.preventDefault()}>
                Analytics
              </NavigationMenuLink>
              <NavigationMenuLink href="#b" closeOnClick={false} onClick={(event) => event.preventDefault()}>
                Stay
              </NavigationMenuLink>
            </NavigationMenuContent>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>,
    )
    const trigger = screen.getByRole("button", { name: "Product" })
    await user.click(trigger)
    await user.click(await screen.findByRole("link", { name: "Stay" }))
    expect(trigger).toHaveAttribute("aria-expanded", "true")
    await user.click(screen.getByRole("link", { name: "Analytics" }))
    await waitFor(() => expect(trigger).toHaveAttribute("aria-expanded", "false"))
  })

  it("keeps a disabled trigger focusable and opens nothing", { tags: ["@enhancement"] }, async () => {
    const user = userEvent.setup()
    render(
      <NavigationMenu>
        <NavigationMenuList>
          <NavigationMenuItem>
            <NavigationMenuTrigger disabled>Product</NavigationMenuTrigger>
            <NavigationMenuContent>
              <NavigationMenuLink href="#a">Analytics</NavigationMenuLink>
            </NavigationMenuContent>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>,
    )
    const trigger = screen.getByRole("button", { name: "Product" })
    expect(trigger).toHaveAttribute("aria-disabled", "true")
    expect(trigger).not.toBeDisabled()
    expect(trigger).toHaveClass("aria-disabled:opacity-60", "aria-disabled:cursor-not-allowed")
    await user.tab()
    expect(trigger).toHaveFocus()
    await user.click(trigger)
    await user.keyboard("{ArrowDown}")
    expect(screen.queryByRole("link", { name: "Analytics" })).toBeNull()
  })

  it("renders a router's link and keeps our slot and classes on it", async () => {
    const user = userEvent.setup()
    render(<NavigationMenuRouter />)
    const inRow = screen.getByRole("link", { name: "Components" })
    expect(inRow).toHaveAttribute("href", "/docs/components/button")
    expect(inRow).toHaveAttribute("data-slot", "navigation-menu-link")
    expect(inRow).toHaveClass("h-9")
    await user.click(screen.getByRole("button", { name: "Get started" }))
    const inPanel = await screen.findByRole("link", { name: /Installation/ })
    expect(inPanel).toHaveAttribute("href", "/docs/installation")
    expect(inPanel).toHaveClass("rounded-sm")
  })

  it("is a column when vertical, opening beside the item", async () => {
    const user = userEvent.setup()
    render(<NavigationMenuVertical />)
    const nav = screen.getByRole("navigation", { name: "Sidebar" })
    expect(nav).toHaveAttribute("data-orientation", "vertical")
    await user.tab()
    expect(screen.getByRole("link", { name: "Overview" })).toHaveFocus()
    await user.keyboard("{ArrowDown}")
    const projects = screen.getByRole("button", { name: "Projects" })
    expect(projects).toHaveFocus()
    await user.click(projects)
    await screen.findByRole("link", { name: "Atlas" })
    const positioner = document.querySelector("[data-slot=navigation-menu-popup]")!.parentElement!
    expect(positioner.getAttribute("data-side")).toMatch(/right|inline-end/)
  })

  it("turns the arrow keys around in a right-to-left page", { tags: ["@enhancement"] }, async () => {
    const user = userEvent.setup()
    render(<NavigationMenuRtl />)
    expect(screen.getByRole("navigation", { name: "التنقل الرئيسي" })).toBeInTheDocument()
    await user.tab()
    expect(screen.getByRole("button", { name: "المنتج" })).toHaveFocus()
    await user.keyboard("{ArrowLeft}")
    expect(screen.getByRole("link", { name: "الأسعار" })).toHaveFocus()
    // The panel is portaled out of the dir="rtl" box, so it takes the direction itself.
    await user.click(screen.getByRole("button", { name: "المنتج" }))
    const link = await screen.findByRole("link", { name: /التحليلات/ })
    expect(link.closest("[dir=rtl]")).toBe(document.querySelector("[data-slot=navigation-menu-popup]")!.parentElement)
  })

  it("accepts className as a function of the state", async () => {
    const user = userEvent.setup()
    render(
      <NavigationMenu>
        <NavigationMenuList>
          <NavigationMenuItem>
            <NavigationMenuTrigger className={(state) => (state.open ? "is-open" : "is-closed")}>Product</NavigationMenuTrigger>
            <NavigationMenuContent>
              <NavigationMenuLink href="#a" className={(state) => (state.active ? "is-active" : "not-active")}>
                Analytics
              </NavigationMenuLink>
            </NavigationMenuContent>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>,
    )
    const trigger = screen.getByRole("button", { name: "Product" })
    expect(trigger).toHaveClass("is-closed", "h-9")
    await user.click(trigger)
    expect(trigger).toHaveClass("is-open", "h-9")
    expect(await screen.findByRole("link", { name: "Analytics" })).toHaveClass("not-active", "rounded-sm")
  })

  it("keeps a panel's links in the HTML while closed with keepMounted, hidden", () => {
    render(
      <NavigationMenu>
        <NavigationMenuList>
          <NavigationMenuItem>
            <NavigationMenuTrigger>Product</NavigationMenuTrigger>
            <NavigationMenuContent keepMounted>
              <NavigationMenuLink href="#a">Analytics</NavigationMenuLink>
            </NavigationMenuContent>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>,
    )
    // In the DOM for a crawler, not shown and not read.
    const link = document.querySelector('a[href="#a"]')
    expect(link).not.toBeNull()
    expect(screen.queryByRole("link", { name: "Analytics" })).toBeNull()
  })

  it("lets a long panel scroll inside itself and gives Avatars the panel's colour", async () => {
    const user = userEvent.setup()
    render(<NavigationMenuDemo />)
    await user.click(screen.getByRole("button", { name: "Product" }))
    const link = await screen.findByRole("link", { name: /Analytics/ })
    expect(link.closest("[data-slot=navigation-menu-content]")).toHaveClass("max-h-(--available-height)", "overflow-y-auto")
    expect(document.querySelector("[data-slot=navigation-menu-popup]")).toHaveClass("[--avatar-cutout:var(--color-popover)]")
  })

  it("rests its text slightly faded and brings it to full strength, as our ghost Button", () => {
    render(<NavigationMenuDemo />)
    const classes = [
      "text-foreground/75",
      "dark:text-foreground/85",
      "not-aria-disabled:hover:text-foreground",
      "not-aria-disabled:active:text-foreground",
      "focus-visible:text-foreground",
      "aria-disabled:text-foreground",
      "aria-expanded:text-foreground",
      "data-active:text-foreground",
    ]
    for (const item of [screen.getByRole("button", { name: "Product" }), screen.getByRole("link", { name: "Docs" })]) {
      expect(item).toHaveClass(...classes)
      // Never the full colour as a plain class: it would win over the fade.
      expect(item.className.split(" ")).not.toContain("text-foreground")
    }
  })

  it("changes colour over 150ms as Button does, the outline at once", () => {
    render(<NavigationMenuDemo />)
    const item = screen.getByRole("button", { name: "Product" })
    expect(item).toHaveClass("transition-[color,background-color,border-color,text-decoration-color,fill,stroke]", "duration-150")
    expect(item).not.toHaveClass("transition-colors", "select-none")
  })

  it("opens a second level from a row of the panel", async () => {
    const user = userEvent.setup()
    render(<NavigationMenuNested />)
    await user.click(screen.getByRole("button", { name: "Handbook" }))
    const row = await screen.findByRole("button", { name: "Styling" })
    // A submenu is a column of the panel's rows: no landmark of its own, no name.
    const submenu = row.closest("[data-slot=navigation-menu]")!
    expect(submenu.tagName).toBe("DIV")
    expect(submenu).toHaveAttribute("data-nested")
    expect(submenu).toHaveAttribute("data-orientation", "vertical")
    expect(submenu).not.toHaveAttribute("aria-label")
    // Its trigger is a row of the panel, not an item of the top row.
    expect(row).toHaveClass("rounded-sm", "p-2", "w-full", "justify-between", "aria-expanded:bg-accent")
    expect(row).not.toHaveClass("h-9")
    expect(screen.getByRole("link", { name: "Welcome" })).toHaveClass("rounded-sm", "p-2")

    await user.click(row)
    expect(await screen.findByRole("link", { name: "Dark mode" })).toBeInTheDocument()
    expect(row).toHaveAttribute("aria-expanded", "true")
    // Each panel is named by its own trigger, so the two landmarks differ.
    expect(screen.getByRole("navigation", { name: "Handbook" })).toBeInTheDocument()
    expect(screen.getByRole("navigation", { name: "Styling" })).toBeInTheDocument()
    // Two panels now: the menu's and the submenu's; the first stays open.
    expect(document.querySelectorAll("[data-slot=navigation-menu-popup]")).toHaveLength(2)
    expect(screen.getByRole("button", { name: "Handbook" })).toHaveAttribute("aria-expanded", "true")
    await expectNoA11yViolations(document.body)
  })

  it("keeps a second level in the same panel: rows beside the links of the chosen one", async () => {
    const user = userEvent.setup()
    render(<NavigationMenuInline />)
    await user.click(screen.getByRole("button", { name: "Product" }))
    const row = await screen.findByRole("button", { name: "Developers" })
    const submenu = row.closest("[data-slot=navigation-menu]")!
    expect(submenu).toHaveAttribute("data-inline")
    expect(submenu).toHaveAttribute("data-nested")
    // One panel only: the second level opens no popup of its own.
    expect(document.querySelectorAll("[data-slot=navigation-menu-popup]")).toHaveLength(1)
    const panel = submenu.querySelector("[data-slot=navigation-menu-panel]")!
    expect(panel).toHaveClass("flex-1", "overflow-hidden")

    // The default row is chosen, lit, and its links are in the panel beside it.
    expect(row).toHaveAttribute("aria-expanded", "true")
    expect(row).toHaveClass("aria-expanded:bg-accent", "rounded-sm", "p-2")
    // No chevron: nothing opens beside the row.
    expect(row.querySelector("svg")).toBeNull()
    const link = await screen.findByRole("link", { name: /API reference/ })
    expect(panel.contains(link)).toBe(true)
    expect(link.closest("[data-slot=navigation-menu-content]")).not.toHaveClass("p-1")

    // Another row swaps the links in place.
    await user.hover(screen.getByRole("button", { name: "Design systems" }))
    const tokens = await screen.findByRole("link", { name: /Tokens/ })
    expect(panel.contains(tokens)).toBe(true)
    expect(screen.getByRole("button", { name: "Design systems" })).toHaveAttribute("aria-expanded", "true")
    expect(row).toHaveAttribute("aria-expanded", "false")
    await waitFor(() => expect(screen.queryByRole("link", { name: /API reference/ })).toBeNull())
    expect(document.querySelectorAll("[data-slot=navigation-menu-popup]")).toHaveLength(1)
    await expectNoA11yViolations(document.body)

    // A click on the chosen row never empties the panel, and the rows are a column
    // for the arrow keys.
    const chosen = screen.getByRole("button", { name: "Design systems" })
    await user.click(chosen)
    expect(chosen).toHaveAttribute("aria-expanded", "true")
    expect(screen.getByRole("link", { name: /Tokens/ })).toBeInTheDocument()
    expect(submenu).toHaveAttribute("data-orientation", "vertical")
    chosen.focus()
    await user.keyboard("{ArrowDown}")
    expect(screen.getByRole("button", { name: "Startups" })).toHaveFocus()
  })

  it("says why a disabled trigger is disabled, in a tooltip on focus", { tags: ["@enhancement"] }, async () => {
    const user = userEvent.setup()
    render(<NavigationMenuDisabled />)
    const trigger = screen.getByRole("button", { name: "Reports" })
    expect(trigger).toHaveAttribute("aria-disabled", "true")
    expect(trigger).toHaveAttribute("data-slot", "navigation-menu-trigger")
    expect(trigger).toHaveClass("h-9")
    // Every item is a Tab stop, so Tab reaches it. The arrow keys pass over it
    // (Base UI's list skips an inactive item).
    await user.tab()
    await user.keyboard("{ArrowRight}")
    expect(screen.getByRole("link", { name: "Settings" })).toHaveFocus()
    await user.tab({ shift: true })
    expect(trigger).toHaveFocus()
    expect(await screen.findByText("Available on the Business plan")).toBeInTheDocument()
    // The tooltip marks its trigger data-popup-open; the open look reads
    // aria-expanded instead, so the item neither lights up nor turns its chevron.
    expect(trigger).toHaveAttribute("aria-expanded", "false")
    expect(trigger.className).not.toContain("data-popup-open")
    await user.keyboard("{ArrowDown}")
    expect(screen.queryByRole("link", { name: "Usage" })).toBeNull()
  })

  it("shows the same links in a dialog from a menu button, each link closing it", async () => {
    const user = userEvent.setup()
    render(<NavigationMenuPhone />)
    await user.click(screen.getByRole("button", { name: "Open menu" }))
    const dialog = await screen.findByRole("dialog", { name: "Menu" })
    const nav = within(dialog).getByRole("navigation", { name: "Site, on a phone" })
    const link = within(nav).getByRole("link", { name: "Pricing" })
    expect(link.tagName).toBe("A")
    expect(link).toHaveAttribute("href", "#pricing-phone")
    await expectNoA11yViolations(document.body)
    link.addEventListener("click", (event) => event.preventDefault())
    await user.click(link)
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
  })

  it("accepts shadcn's NavigationMenuIndicator and draws nothing for it", () => {
    const { container } = render(<NavigationMenuIndicator className="x" />)
    expect(container).toBeEmptyDOMElement()
  })

  it("shows the focus outline, never a ring, on items and links", () => {
    render(<NavigationMenuDemo />)
    for (const item of [screen.getByRole("button", { name: "Product" }), screen.getByRole("link", { name: "Docs" })]) {
      expect(item).toHaveClass("outline-none", "focus-visible:outline-2", "focus-visible:outline-solid", "focus-visible:outline-offset-2", "focus-visible:outline-ring")
    }
  })

  it("raises no console errors or warnings in the examples", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {})
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    const user = userEvent.setup()
    render(
      <>
        <NavigationMenuDemo />
        <NavigationMenuIcons />
        <NavigationMenuNested />
        <NavigationMenuDisabled />
        <NavigationMenuPhone />
      </>,
    )
    await user.click(screen.getAllByRole("button", { name: "Product" })[0])
    await screen.findByRole("link", { name: /Analytics/ })
    await user.click(screen.getByRole("button", { name: "Open menu" }))
    await screen.findByRole("dialog", { name: "Menu" })
    expect(error).not.toHaveBeenCalled()
    expect(warn).not.toHaveBeenCalled()
    error.mockRestore()
    warn.mockRestore()
  })

  it("has no accessibility violations, closed and open", async () => {
    const user = userEvent.setup()
    render(
      <main>
        <NavigationMenuDemo />
        <NavigationMenuIcons />
        <NavigationMenuVertical />
        <NavigationMenuRtl />
      </main>,
    )
    await expectNoA11yViolations(document.body)
    await user.click(screen.getByRole("button", { name: "Product" }))
    await screen.findByRole("link", { name: /Analytics/ })
    await expectNoA11yViolations(document.body)
    // A menu whose only trigger is open: the panel takes the trigger's name, which
    // must differ from the menu's own.
    await user.click(screen.getByRole("button", { name: "Resources" }))
    await screen.findByRole("link", { name: "Guides" })
    await expectNoA11yViolations(document.body)
  })
})

describe("Navigation Menu, the WAI-ARIA disclosure pattern", () => {
  it("toggles the focused trigger's panel with Enter, keeping focus on the trigger", async () => {
    const user = userEvent.setup()
    render(<NavigationMenuDemo />)
    const trigger = screen.getByRole("button", { name: "Product" })
    await user.tab()
    await user.keyboard("{Enter}")
    expect(await screen.findByRole("link", { name: /Analytics/ })).toBeInTheDocument()
    expect(trigger).toHaveAttribute("aria-expanded", "true")
    expect(trigger).toHaveFocus()
    await user.keyboard("{Enter}")
    await waitFor(() => expect(trigger).toHaveAttribute("aria-expanded", "false"))
    await waitFor(() => expect(screen.queryByRole("link", { name: /Analytics/ })).toBeNull())
    expect(trigger).toHaveFocus()
  })

  it("toggles the focused trigger's panel with Space, keeping focus on the trigger", async () => {
    const user = userEvent.setup()
    render(<NavigationMenuDemo />)
    const trigger = screen.getByRole("button", { name: "Product" })
    await user.tab()
    await user.keyboard(" ")
    expect(await screen.findByRole("link", { name: /Analytics/ })).toBeInTheDocument()
    expect(trigger).toHaveAttribute("aria-expanded", "true")
    await user.keyboard(" ")
    await waitFor(() => expect(trigger).toHaveAttribute("aria-expanded", "false"))
    expect(trigger).toHaveFocus()
  })

  it("makes each trigger a native button that says whether its panel is shown", async () => {
    const user = userEvent.setup()
    render(<NavigationMenuDemo />)
    for (const name of ["Product", "Solutions"]) {
      const trigger = screen.getByRole("button", { name })
      expect(trigger.tagName).toBe("BUTTON")
      expect(trigger).toHaveAttribute("type", "button")
      expect(trigger).toHaveAttribute("aria-expanded", "false")
    }
    await user.click(screen.getByRole("button", { name: "Product" }))
    expect(screen.getByRole("button", { name: "Product" })).toHaveAttribute("aria-expanded", "true")
    expect(screen.getByRole("button", { name: "Solutions" })).toHaveAttribute("aria-expanded", "false")
  })

  it("points the open trigger at its panel with aria-controls", async () => {
    const user = userEvent.setup()
    render(<NavigationMenuDemo />)
    const trigger = screen.getByRole("button", { name: "Product" })
    await user.click(trigger)
    const link = await screen.findByRole("link", { name: /Analytics/ })
    const controlled = document.getElementById(trigger.getAttribute("aria-controls")!)
    expect(controlled).toHaveAttribute("data-slot", "navigation-menu-popup")
    expect(controlled!.contains(link)).toBe(true)
  })
})

describe("Navigation Menu, opening and closing", () => {
  it("opens on hover and closes when the pointer leaves the row and the panel", { tags: ["@enhancement"] }, async () => {
    const user = userEvent.setup()
    render(
      <>
        <NavigationMenuDemo />
        <button type="button">Elsewhere</button>
      </>,
    )
    const trigger = screen.getByRole("button", { name: "Product" })
    await user.hover(trigger)
    await waitFor(() => expect(trigger).toHaveAttribute("aria-expanded", "true"))
    await user.unhover(trigger)
    await user.hover(screen.getByRole("button", { name: "Elsewhere" }))
    await waitFor(() => expect(trigger).toHaveAttribute("aria-expanded", "false"))
  })

  it("closes on a click outside the menu", { tags: ["@enhancement"] }, async () => {
    const user = userEvent.setup()
    render(
      <>
        <NavigationMenuDemo />
        <button type="button">Elsewhere</button>
      </>,
    )
    const trigger = screen.getByRole("button", { name: "Product" })
    await user.click(trigger)
    await screen.findByRole("link", { name: /Analytics/ })
    await user.click(screen.getByRole("button", { name: "Elsewhere" }))
    await waitFor(() => expect(trigger).toHaveAttribute("aria-expanded", "false"))
    expect(screen.getByRole("button", { name: "Elsewhere" })).toHaveFocus()
  })

  it("moves Tab from an open trigger through its panel's links, then on to the next item", { tags: ["@enhancement"] }, async () => {
    const user = userEvent.setup()
    render(<NavigationMenuDemo />)
    await user.tab()
    await user.keyboard("{Enter}")
    await screen.findByRole("link", { name: /Analytics/ })
    const order: string[] = []
    for (let i = 0; i < 5; i++) {
      await user.tab()
      order.push((document.activeElement as HTMLElement).querySelector(".font-medium")?.textContent ?? document.activeElement!.textContent!)
    }
    expect(order).toEqual(["Analytics", "Automations", "Integrations", "Security", "Solutions"])
  })

  it("closes the panel when focus leaves the menu", { tags: ["@enhancement"] }, async () => {
    const user = userEvent.setup()
    render(
      <>
        <NavigationMenuDemo />
        <button type="button">Elsewhere</button>
      </>,
    )
    const trigger = screen.getByRole("button", { name: "Product" })
    await user.tab()
    await user.keyboard("{Enter}")
    await screen.findByRole("link", { name: /Analytics/ })
    // Through the panel's four links and the row's other three items, then out.
    for (let i = 0; i < 8; i++) await user.tab()
    expect(screen.getByRole("button", { name: "Elsewhere" })).toHaveFocus()
    await waitFor(() => expect(trigger).toHaveAttribute("aria-expanded", "false"))
  })

  it("follows a controlled value: a button outside opens a panel, and a click on its trigger reports the close", async () => {
    const user = userEvent.setup()
    function Controlled() {
      const [value, setValue] = React.useState<unknown>(null)
      return (
        <>
          <NavigationMenu value={value} onValueChange={setValue}>
            <NavigationMenuList>
              <NavigationMenuItem value="billing">
                <NavigationMenuTrigger>Billing</NavigationMenuTrigger>
                <NavigationMenuContent>
                  <NavigationMenuLink href="#invoices">Invoices</NavigationMenuLink>
                </NavigationMenuContent>
              </NavigationMenuItem>
            </NavigationMenuList>
          </NavigationMenu>
          <button type="button" onClick={() => setValue("billing")}>
            Show billing
          </button>
          <output data-testid="open">open: {String(value)}</output>
        </>
      )
    }
    render(<Controlled />)
    await user.click(screen.getByRole("button", { name: "Show billing" }))
    expect(await screen.findByRole("link", { name: "Invoices" })).toBeInTheDocument()
    // The panel is still named by its trigger when the value comes from outside.
    expect(screen.getByRole("navigation", { name: "Billing" })).toHaveAttribute("data-slot", "navigation-menu-popup")
    await user.click(screen.getByRole("button", { name: "Billing" }))
    await waitFor(() => expect(screen.getByTestId("open")).toHaveTextContent("open: null"))
    await waitFor(() => expect(screen.queryByRole("link", { name: "Invoices" })).toBeNull())
  })

  it("makes the strip over the gap as deep as sideOffset, on any side", { tags: ["@enhancement"] }, async () => {
    const user = userEvent.setup()
    render(
      <NavigationMenu side="top" sideOffset={16}>
        <NavigationMenuList>
          <NavigationMenuItem>
            <NavigationMenuTrigger>Legal</NavigationMenuTrigger>
            <NavigationMenuContent>
              <NavigationMenuLink href="#terms">Terms</NavigationMenuLink>
            </NavigationMenuContent>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>,
    )
    await user.click(screen.getByRole("button", { name: "Legal" }))
    await screen.findByRole("link", { name: "Terms" })
    const positioner = document.querySelector<HTMLElement>("[data-slot=navigation-menu-popup]")!.parentElement!
    expect(positioner.style.getPropertyValue("--navigation-menu-gap")).toBe("16px")
    expect(positioner).toHaveClass("data-[side=top]:before:top-full", "data-[side=top]:before:h-(--navigation-menu-gap)")
  })
})
