// Sidebar's behaviour, one test per line of its list. Sources: shadcn's Sidebar
// (the parts and props pasted code relies on), our Sheet (the phone panel) and
// our own rules: disabled stays focusable, a name for every icon button, nothing
// focusable off the screen. What needs a real browser (the slide, the widths of
// the rail, the inset surface, 320px) waits for e2e/sidebar.spec.ts.
import * as React from "react"
import { act, render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"

import { examples } from "@/components/examples"
import SidebarActions from "@/components/examples/sidebar-actions"
import SidebarControlled from "@/components/examples/sidebar-controlled"
import SidebarDemo from "@/components/examples/sidebar-demo"
import SidebarDisabled from "@/components/examples/sidebar-disabled"
import SidebarRtl from "@/components/examples/sidebar-rtl"
import SidebarSkeleton from "@/components/examples/sidebar-skeleton"
import SidebarStatic from "@/components/examples/sidebar-static"
import SidebarSubmenu from "@/components/examples/sidebar-submenu"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupLabel,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar"
import { expectNoA11yViolations } from "./a11y"
import { settle } from "./patterns/input"

type AppProps = React.ComponentProps<typeof SidebarProvider> & {
  sidebar?: Partial<React.ComponentProps<typeof Sidebar>>
  children?: React.ReactNode
}

function App({ sidebar = {}, children, ...props }: AppProps) {
  return (
    <SidebarProvider {...props}>
      <Sidebar {...sidebar}>
        <SidebarContent role="navigation" aria-label="Main">
          <SidebarGroup>
            <SidebarGroupLabel>Workspace</SidebarGroupLabel>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton isActive tooltip="Home" render={<a href="#home" />}>
                  <span>Home</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton tooltip={{ children: "Inbox", className: "from-test" }}>
                  <span>Inbox</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              {children}
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
        <SidebarRail />
      </Sidebar>
      <SidebarInset>
        <SidebarTrigger />
        <input aria-label="Title" />
        <div contentEditable suppressContentEditableWarning aria-label="Notes" role="textbox" tabIndex={0} />
      </SidebarInset>
    </SidebarProvider>
  )
}

const sidebar = () => document.querySelector<HTMLElement>("[data-slot=sidebar]")!
const theTrigger = () => document.querySelector<HTMLElement>("[data-slot=sidebar-trigger]")!

// jsdom answers no to every media query (tests/setup.ts), which is a wide screen
// here. A phone answers yes to the sidebar's query.
function onAPhone() {
  const original = window.matchMedia
  window.matchMedia = ((query: string) => ({
    matches: query.includes("max-width: 767px"),
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  })) as typeof window.matchMedia
  return () => {
    window.matchMedia = original
  }
}

afterEach(() => {
  document.cookie = "sidebar_state=; path=/; max-age=0"
  vi.restoreAllMocks()
})

describe("Sidebar", () => {
  describe("opening and closing", () => {
    it("is open at first and says so on the sidebar and on the trigger", () => {
      render(<App />)
      expect(sidebar()).toHaveAttribute("data-state", "expanded")
      expect(sidebar()).toHaveAttribute("data-collapsible", "")
      expect(theTrigger()).toHaveAttribute("aria-expanded", "true")
    })

    it("collapses and opens again on a click on the trigger", async () => {
      const user = userEvent.setup()
      render(<App />)
      await user.click(theTrigger())
      expect(sidebar()).toHaveAttribute("data-state", "collapsed")
      expect(sidebar()).toHaveAttribute("data-collapsible", "offcanvas")
      expect(theTrigger()).toHaveAttribute("aria-expanded", "false")
      await user.click(theTrigger())
      expect(sidebar()).toHaveAttribute("data-state", "expanded")
    })

    it("starts collapsed with defaultOpen={false}", () => {
      render(<App defaultOpen={false} />)
      expect(sidebar()).toHaveAttribute("data-state", "collapsed")
    })

    it("leaves the state to the code that holds it (open, onOpenChange)", async () => {
      const user = userEvent.setup()
      const onOpenChange = vi.fn()
      const { rerender } = render(<App open onOpenChange={onOpenChange} />)
      await user.click(theTrigger())
      expect(onOpenChange).toHaveBeenCalledWith(false)
      expect(sidebar()).toHaveAttribute("data-state", "expanded")
      rerender(<App open={false} onOpenChange={onOpenChange} />)
      expect(sidebar()).toHaveAttribute("data-state", "collapsed")
    })

    it("runs the trigger's own onClick too", async () => {
      const user = userEvent.setup()
      const onClick = vi.fn()
      render(
        <SidebarProvider>
          <Sidebar />
          <SidebarTrigger onClick={onClick} />
        </SidebarProvider>,
      )
      await user.click(theTrigger())
      expect(onClick).toHaveBeenCalledTimes(1)
      expect(sidebar()).toHaveAttribute("data-state", "collapsed")
    })

    it("toggles on a click on the rail, which the Tab key and a screen reader never meet", async () => {
      const user = userEvent.setup()
      render(<App />)
      const rail = document.querySelector<HTMLElement>("[data-slot=sidebar-rail]")!
      expect(rail).toHaveAttribute("tabindex", "-1")
      expect(rail).toHaveAttribute("aria-hidden", "true")
      expect(screen.getAllByRole("button", { name: "Toggle Sidebar" })).toHaveLength(1)
      await user.click(rail)
      expect(sidebar()).toHaveAttribute("data-state", "collapsed")
      await user.click(rail)
      expect(sidebar()).toHaveAttribute("data-state", "expanded")
    })

    it("gives useSidebar the state and a way to change it", async () => {
      const user = userEvent.setup()
      render(<SidebarControlled />)
      expect(screen.getByText("The sidebar is open.")).toBeInTheDocument()
      await user.click(screen.getByRole("button", { name: "Hide navigation" }))
      expect(screen.getByText("The sidebar is closed.")).toBeInTheDocument()
      expect(screen.getByRole("button", { name: "Show navigation" })).toBeInTheDocument()
    })

    it("throws when a part is used outside a SidebarProvider", () => {
      vi.spyOn(console, "error").mockImplementation(() => {})
      function Lost() {
        useSidebar()
        return null
      }
      expect(() => render(<Lost />)).toThrow("useSidebar must be used within a SidebarProvider.")
    })
  })

  describe("the keyboard shortcut", () => {
    it("toggles on ⌘B and on Ctrl+B", async () => {
      const user = userEvent.setup()
      render(<App />)
      await user.keyboard("{Meta>}b{/Meta}")
      expect(sidebar()).toHaveAttribute("data-state", "collapsed")
      await user.keyboard("{Control>}b{/Control}")
      expect(sidebar()).toHaveAttribute("data-state", "expanded")
      await user.keyboard("b")
      expect(sidebar()).toHaveAttribute("data-state", "expanded")
    })

    it("names the shortcut on the trigger for assistive technology", () => {
      render(<App />)
      expect(theTrigger()).toHaveAttribute("aria-keyshortcuts", "Meta+B Control+B")
    })

    it("listens for another key with keyboardShortcut", async () => {
      const user = userEvent.setup()
      render(<App keyboardShortcut="k" />)
      await user.keyboard("{Meta>}b{/Meta}")
      expect(sidebar()).toHaveAttribute("data-state", "expanded")
      await user.keyboard("{Meta>}k{/Meta}")
      expect(sidebar()).toHaveAttribute("data-state", "collapsed")
      expect(theTrigger()).toHaveAttribute("aria-keyshortcuts", "Meta+K Control+K")
    })

    it("has no shortcut with keyboardShortcut={false}", async () => {
      const user = userEvent.setup()
      render(<App keyboardShortcut={false} />)
      await user.keyboard("{Meta>}b{/Meta}")
      expect(sidebar()).toHaveAttribute("data-state", "expanded")
      expect(theTrigger()).not.toHaveAttribute("aria-keyshortcuts")
    })

    it("works from a text field and leaves ⌘B to a rich text editor", { tags: ["@enhancement"] }, async () => {
      const user = userEvent.setup()
      render(<App />)
      await user.click(screen.getByRole("textbox", { name: "Title" }))
      await user.keyboard("{Meta>}b{/Meta}")
      expect(sidebar()).toHaveAttribute("data-state", "collapsed")
      const notes = screen.getByRole("textbox", { name: "Notes" })
      // jsdom has no isContentEditable; a browser sets it from the attribute.
      Object.defineProperty(notes, "isContentEditable", { value: true })
      notes.focus()
      await user.keyboard("{Meta>}b{/Meta}")
      expect(sidebar()).toHaveAttribute("data-state", "collapsed")
    })
  })

  describe("the cookie", () => {
    it("writes none by default", async () => {
      const user = userEvent.setup()
      render(<App />)
      await user.click(theTrigger())
      expect(document.cookie).toBe("")
    })

    it("writes the state under cookieName on every change", { tags: ["@enhancement"] }, async () => {
      const user = userEvent.setup()
      render(<App cookieName="sidebar_state" />)
      await user.click(theTrigger())
      expect(document.cookie).toContain("sidebar_state=false")
      await user.click(theTrigger())
      expect(document.cookie).toContain("sidebar_state=true")
    })
  })

  describe("looks", () => {
    it("says its variant, side and way of collapsing in data attributes", async () => {
      const user = userEvent.setup()
      render(<App sidebar={{ variant: "floating", side: "right", collapsible: "icon" }} />)
      expect(sidebar()).toHaveAttribute("data-variant", "floating")
      expect(sidebar()).toHaveAttribute("data-side", "right")
      await user.click(theTrigger())
      expect(sidebar()).toHaveAttribute("data-collapsible", "icon")
    })

    it("is a plain column with collapsible=\"none\", on a phone too", () => {
      const restore = onAPhone()
      render(<SidebarStatic />)
      expect(sidebar()).not.toHaveAttribute("data-state")
      expect(screen.getByRole("link", { name: "Home" })).toBeInTheDocument()
      expect(screen.queryByRole("dialog")).toBeNull()
      restore()
    })

    it("sets the widths as variables a style can override", () => {
      render(<App style={{ "--sidebar-width": "20rem" } as React.CSSProperties} />)
      const wrapper = document.querySelector<HTMLElement>("[data-slot=sidebar-wrapper]")!
      expect(wrapper.style.getPropertyValue("--sidebar-width")).toBe("20rem")
      expect(wrapper.style.getPropertyValue("--sidebar-width-icon")).toBe("3rem")
    })

    it("hides what is inside from the Tab key and from readers while it is off the screen", { tags: ["@enhancement"] }, () => {
      render(<App />)
      // jsdom applies no stylesheet: the class is what a browser acts on (measured there).
      expect(document.querySelector("[data-slot=sidebar-inner]")).toHaveClass("group-data-[collapsible=offcanvas]:invisible")
      expect(document.querySelector("[data-slot=sidebar-rail]")).toHaveClass("visible")
    })

    it("renders SidebarInset as main, or as another element where the page has one", () => {
      const { unmount } = render(<App />)
      expect(screen.getByRole("main")).toHaveAttribute("data-slot", "sidebar-inset")
      unmount()
      render(
        <SidebarProvider>
          <SidebarInset render={<div />}>Page</SidebarInset>
        </SidebarProvider>,
      )
      expect(screen.queryByRole("main")).toBeNull()
      expect(screen.getByText("Page")).toHaveAttribute("data-slot", "sidebar-inset")
    })
  })

  describe("a row", () => {
    it("is a button by default and a link through render", () => {
      render(<App />)
      expect(screen.getByRole("button", { name: "Inbox" })).toHaveAttribute("type", "button")
      expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute("href", "#home")
    })

    it("marks the current row: aria-current page on a link, true on a button", () => {
      render(
        <App>
          <SidebarMenuItem>
            <SidebarMenuButton isActive>
              <span>Drafts</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </App>,
      )
      const link = screen.getByRole("link", { name: "Home" })
      expect(link).toHaveAttribute("aria-current", "page")
      expect(link).toHaveAttribute("data-active")
      expect(screen.getByRole("button", { name: "Drafts" })).toHaveAttribute("aria-current", "true")
      expect(screen.getByRole("button", { name: "Inbox" })).not.toHaveAttribute("aria-current")
      expect(screen.getByRole("button", { name: "Inbox" })).not.toHaveAttribute("data-active")
    })

    it("says its size and variant in data attributes", () => {
      render(
        <App>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" variant="outline">
              <span>Account</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </App>,
      )
      const row = screen.getByRole("button", { name: "Account" })
      expect(row).toHaveAttribute("data-size", "lg")
      expect(row).toHaveAttribute("data-variant", "outline")
      expect(row).toHaveClass("h-12", "border")
      expect(screen.getByRole("button", { name: "Inbox" })).toHaveAttribute("data-size", "default")
    })

    it("keeps a disabled row focusable and stops its click", async () => {
      const user = userEvent.setup()
      const onClick = vi.fn()
      render(
        <App>
          <SidebarMenuItem>
            <SidebarMenuButton disabled onClick={onClick}>
              <span>Reports</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton disabled onClick={onClick} render={<a href="#billing" />}>
              <span>Billing</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </App>,
      )
      const row = screen.getByRole("button", { name: "Reports" })
      expect(row).toHaveAttribute("aria-disabled", "true")
      expect(row).not.toBeDisabled()
      row.focus()
      expect(row).toHaveFocus()
      await user.click(row)
      await user.keyboard("{Enter}")
      expect(onClick).not.toHaveBeenCalled()
      const link = screen.getByRole("link", { name: "Billing" })
      const followed = !link.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }))
      expect(followed).toBe(true)
      expect(onClick).not.toHaveBeenCalled()
    })

    it("says why a disabled row is disabled, in a tooltip on focus", { tags: ["@enhancement"] }, async () => {
      render(<SidebarDisabled />)
      const row = screen.getByRole("button", { name: "Reports" })
      expect(row).toHaveAttribute("aria-disabled", "true")
      await act(async () => {
        row.focus()
        await settle()
      })
      expect(row).toHaveAccessibleDescription("Available on the Business plan")
    })

    it("shows its tooltip on the icon rail and not while the sidebar is open", async () => {
      const user = userEvent.setup()
      render(<App sidebar={{ collapsible: "icon" }} />)
      const row = screen.getByRole("link", { name: "Home" })
      await user.hover(row)
      await act(settle)
      expect(screen.queryByRole("tooltip")).toBeNull()
      await user.unhover(row)
      await user.click(theTrigger())
      await user.hover(row)
      expect(await screen.findByRole("tooltip")).toHaveTextContent("Home")
    })

    it("does not read the tooltip as the row's description: the row's own text is its name", { tags: ["@enhancement"] }, async () => {
      const user = userEvent.setup()
      render(<App sidebar={{ collapsible: "icon" }} defaultOpen={false} />)
      const row = screen.getByRole("link", { name: "Home" })
      await user.hover(row)
      await screen.findByRole("tooltip")
      expect(row).not.toHaveAttribute("aria-describedby")
      expect(row).toHaveAccessibleName("Home")
    })

    it("opens the tooltip away from the sidebar, and takes TooltipContent's props", async () => {
      const user = userEvent.setup()
      render(<App sidebar={{ collapsible: "icon", side: "right" }} defaultOpen={false} />)
      await user.hover(screen.getByRole("button", { name: "Inbox" }))
      const tip = await screen.findByRole("tooltip")
      expect(tip).toHaveClass("from-test")
      expect(tip).toHaveAttribute("data-side", "left")
    })

    it("opens a second level as the trigger of a Collapsible", async () => {
      const user = userEvent.setup()
      render(
        <App>
          <Collapsible render={<SidebarMenuItem />}>
            <CollapsibleTrigger render={<SidebarMenuButton />}>
              <span>Projects</span>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <SidebarMenuSub>
                <SidebarMenuSubItem>
                  <SidebarMenuSubButton href="#website" isActive>
                    <span>Website</span>
                  </SidebarMenuSubButton>
                </SidebarMenuSubItem>
              </SidebarMenuSub>
            </CollapsibleContent>
          </Collapsible>
        </App>,
      )
      const row = screen.getByRole("button", { name: "Projects" })
      expect(row).toHaveAttribute("aria-expanded", "false")
      expect(row).toHaveAttribute("data-sidebar", "menu-button")
      await user.click(row)
      expect(row).toHaveAttribute("aria-expanded", "true")
      const link = await screen.findByRole("link", { name: "Website" })
      expect(link).toHaveAttribute("aria-current", "page")
      expect(link).toHaveAttribute("data-size", "md")
    })

    it("opens a menu as the trigger of a Dropdown Menu, from the row and from its action", async () => {
      const user = userEvent.setup()
      render(<SidebarDemo />)
      const workspace = screen.getByRole("button", { name: /Acme Inc/ })
      await user.click(workspace)
      expect(await screen.findByRole("menuitem", { name: "Acme Labs" })).toBeInTheDocument()
      expect(workspace).toHaveAttribute("aria-expanded", "true")
      await user.keyboard("{Escape}")
      await act(settle)
      await user.click(screen.getByRole("button", { name: "More for Design" }))
      expect(await screen.findByRole("menuitem", { name: "Rename" })).toBeInTheDocument()
    })

    it("stops the click of an aria-disabled link of the second level", () => {
      render(
        <App>
          <SidebarMenuItem>
            <SidebarMenuSub>
              <SidebarMenuSubItem>
                <SidebarMenuSubButton href="#archive" aria-disabled="true" size="sm">
                  <span>Archive</span>
                </SidebarMenuSubButton>
              </SidebarMenuSubItem>
            </SidebarMenuSub>
          </SidebarMenuItem>
        </App>,
      )
      const link = screen.getByRole("link", { name: "Archive" })
      expect(link).toHaveAttribute("data-size", "sm")
      expect(link.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }))).toBe(false)
    })
  })

  describe("actions, badges and placeholders", () => {
    it("names each action and reads a badge after its row", () => {
      render(<SidebarActions />)
      expect(screen.getByRole("button", { name: "Add project" })).toHaveAttribute("data-slot", "sidebar-group-action")
      expect(screen.getByRole("button", { name: "More for Website" })).toHaveAttribute("data-sidebar", "menu-action")
      const rows = screen.getAllByRole("listitem")
      expect(rows.at(-1)).toHaveTextContent("Brand guide3")
    })

    it("warns in development when an action has no name", () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
      render(
        <App>
          <SidebarMenuItem>
            <SidebarMenuAction>
              <svg />
            </SidebarMenuAction>
          </SidebarMenuItem>
        </App>,
      )
      expect(warn).toHaveBeenCalledWith(expect.stringContaining("SidebarMenuAction: give it a name"))
      warn.mockClear()
      render(
        <SidebarProvider>
          <Sidebar>
            <SidebarGroup>
              <SidebarGroupAction>
                <svg />
              </SidebarGroupAction>
              <SidebarGroupAction aria-label="Add">
                <svg />
              </SidebarGroupAction>
              <SidebarGroupAction>
                <svg />
                <span className="sr-only">Add</span>
              </SidebarGroupAction>
            </SidebarGroup>
          </Sidebar>
        </SidebarProvider>,
      )
      expect(warn).toHaveBeenCalledTimes(1)
      expect(warn).toHaveBeenCalledWith(expect.stringContaining("SidebarGroupAction: give it a name"))
    })

    it("draws placeholder rows of different widths that a reader skips", () => {
      render(<SidebarSkeleton />)
      const lines = [...document.querySelectorAll<HTMLElement>("[data-sidebar=menu-skeleton-text]")]
      expect(lines).toHaveLength(5)
      const widths = lines.map((line) => Number.parseInt(line.style.getPropertyValue("--skeleton-width")))
      for (const width of widths) {
        expect(width).toBeGreaterThanOrEqual(50)
        expect(width).toBeLessThanOrEqual(90)
      }
      expect(new Set(widths).size).toBeGreaterThan(1)
      expect(document.querySelectorAll("[data-sidebar=menu-skeleton-icon]")).toHaveLength(5)
      expect(screen.getByText("Loading projects")).toBeInTheDocument()
      expect(screen.getAllByRole("listitem")).toHaveLength(1)
    })

    it("gives a placeholder row the same width on every render", () => {
      const { container, rerender } = render(<SidebarMenuSkeleton />)
      const width = () => container.querySelector<HTMLElement>("[data-sidebar=menu-skeleton-text]")!.style.getPropertyValue("--skeleton-width")
      const first = width()
      rerender(<SidebarMenuSkeleton />)
      expect(width()).toBe(first)
    })

    it("makes a group's label a trigger that folds the group", async () => {
      const user = userEvent.setup()
      render(<SidebarSubmenu />)
      const label = screen.getByRole("button", { name: "Help" })
      expect(label).toHaveAttribute("data-sidebar", "group-label")
      expect(screen.getByRole("link", { name: "Support" })).toBeInTheDocument()
      await user.click(label)
      await act(settle)
      expect(label).toHaveAttribute("aria-expanded", "false")
    })
  })

  describe("on a phone", () => {
    it("is a sheet the trigger opens, named by mobileTitle", async () => {
      const restore = onAPhone()
      const user = userEvent.setup()
      render(<App sidebar={{ mobileTitle: "Navigation" }} />)
      expect(screen.queryByRole("link", { name: "Home" })).toBeNull()
      expect(theTrigger()).toHaveAttribute("aria-expanded", "false")
      await user.click(theTrigger())
      await act(settle)
      const sheet = screen.getByRole("dialog", { name: "Navigation" })
      expect(sheet).toHaveAttribute("data-mobile", "true")
      expect(sheet).toHaveAttribute("data-slot", "sidebar")
      expect(within(sheet).getByRole("link", { name: "Home" })).toBeInTheDocument()
      expect(within(sheet).queryByRole("button", { name: "Close" })).toBeNull()
      restore()
    })

    it("closes on Escape and returns focus to the trigger", async () => {
      const restore = onAPhone()
      const user = userEvent.setup()
      render(<App />)
      await user.click(theTrigger())
      await act(settle)
      expect(screen.getByRole("dialog", { name: "Sidebar" })).toBeInTheDocument()
      await user.keyboard("{Escape}")
      await act(settle)
      expect(screen.queryByRole("dialog")).toBeNull()
      expect(theTrigger()).toHaveFocus()
      restore()
    })

    it("closes when a link is followed and stays for a button", { tags: ["@enhancement"] }, async () => {
      const restore = onAPhone()
      const user = userEvent.setup()
      render(<App />)
      await user.click(theTrigger())
      await act(settle)
      await user.click(screen.getByRole("button", { name: "Inbox" }))
      await act(settle)
      expect(screen.getByRole("dialog")).toBeInTheDocument()
      await user.click(screen.getByRole("link", { name: "Home" }))
      await act(settle)
      expect(screen.queryByRole("dialog")).toBeNull()
      restore()
    })

    it("opens from the shortcut too, and leaves the wide state alone", async () => {
      const restore = onAPhone()
      const user = userEvent.setup()
      const onOpenChange = vi.fn()
      render(<App onOpenChange={onOpenChange} />)
      await user.keyboard("{Meta>}b{/Meta}")
      await act(settle)
      expect(screen.getByRole("dialog")).toBeInTheDocument()
      expect(onOpenChange).not.toHaveBeenCalled()
      restore()
    })

    it("takes the text direction from DirectionProvider, since the sheet is outside the app's box", async () => {
      const restore = onAPhone()
      const user = userEvent.setup()
      render(<SidebarRtl />)
      await user.click(theTrigger())
      await act(settle)
      const sheet = screen.getByRole("dialog", { name: "الشريط الجانبي" })
      expect(sheet).toHaveAttribute("dir", "rtl")
      expect(sheet).toHaveAttribute("data-side", "right")
      restore()
    })
  })

  describe("accessibility", () => {
    it("names the trigger, and takes a translated name", () => {
      const { unmount } = render(<App />)
      expect(theTrigger()).toHaveAccessibleName("Toggle Sidebar")
      unmount()
      render(<SidebarRtl />)
      expect(theTrigger()).toHaveAccessibleName("إظهار أو إخفاء الشريط الجانبي")
    })

    it("has no axe violations open, collapsed and as a sheet", async () => {
      const user = userEvent.setup()
      const { container, unmount } = render(<SidebarDemo />)
      await expectNoA11yViolations(container)
      await user.click(theTrigger())
      await expectNoA11yViolations(container)
      unmount()
      const restore = onAPhone()
      render(<SidebarDemo />)
      await user.click(theTrigger())
      await act(settle)
      await expectNoA11yViolations(document.body)
      restore()
    })

    it.each(Object.keys(examples).filter((name) => name.startsWith("sidebar-")))("%s has no axe violations", async (name) => {
      const Example = examples[name as keyof typeof examples]
      const { container } = render(<Example />)
      await expectNoA11yViolations(container)
    })
  })
})
