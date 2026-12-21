// Menubar's behaviour, one test per line of its list. Sources: the WAI-ARIA APG menu
// and menubar pattern, Base UI's Menubar (1.8) and shadcn's Menubar. The parts inside
// a menu are Dropdown Menu's, tested in tests/dropdown-menu.test.tsx; this file tests
// the bar and what it adds. What needs a real browser (placement under the bar, the
// hover that switches menus, sizes) is owed to e2e/menubar.spec.ts.
import * as React from "react"
import { act, render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { DirectionProvider } from "@base-ui/react/direction-provider"
import { describe, expect, it, vi } from "vitest"

import MenubarCheckbox from "@/components/examples/menubar-checkbox"
import MenubarDemo from "@/components/examples/menubar-demo"
import MenubarIcons from "@/components/examples/menubar-icons"
import MenubarRadio from "@/components/examples/menubar-radio"
import MenubarRtl from "@/components/examples/menubar-rtl"
import {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarGroup,
  MenubarItem,
  MenubarLabel,
  MenubarLinkItem,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarShortcut,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
} from "@/components/ui/menubar"
import { expectNoA11yViolations } from "./a11y"
import { settle } from "./patterns/input"

function Bar({ disabledEdit = false, ...props }: React.ComponentProps<typeof Menubar> & { disabledEdit?: boolean }) {
  return (
    <>
      <button type="button">Before</button>
      <Menubar aria-label="Document" {...props}>
        <MenubarMenu>
          <MenubarTrigger>File</MenubarTrigger>
          <MenubarContent>
            <MenubarItem>
              New tab <MenubarShortcut>⌘T</MenubarShortcut>
            </MenubarItem>
            <MenubarSub>
              <MenubarSubTrigger>Share</MenubarSubTrigger>
              <MenubarSubContent>
                <MenubarItem>Email a link</MenubarItem>
              </MenubarSubContent>
            </MenubarSub>
            <MenubarSeparator />
            <MenubarItem>Print</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger disabled={disabledEdit}>Edit</MenubarTrigger>
          <MenubarContent>
            <MenubarItem>Undo</MenubarItem>
            <MenubarItem>Redo</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>View</MenubarTrigger>
          <MenubarContent>
            <MenubarItem>Zoom in</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
      <button type="button">After</button>
    </>
  )
}

const bar = () => screen.getByRole("menubar")
const menu = (name: string) => within(bar()).getByRole("menuitem", { name })
const openMenus = () => screen.queryAllByRole("menu")
const item = (name: string | RegExp) => screen.getByRole("menuitem", { name })
const press = async (user: ReturnType<typeof userEvent.setup>, keys: string) => {
  await user.keyboard(keys)
  await act(settle)
}

describe("Menubar", () => {
  describe("structure", () => {
    it("is a menubar of menu items, named by aria-label, horizontal by default", () => {
      render(<Bar />)
      expect(bar()).toHaveAccessibleName("Document")
      expect(bar()).toHaveAttribute("data-orientation", "horizontal")
      expect(within(bar()).getAllByRole("menuitem").map((trigger) => trigger.textContent)).toEqual(["File", "Edit", "View"])
    })

    it("says on each name that it opens a menu and whether the menu is open", async () => {
      const user = userEvent.setup()
      render(<Bar />)
      expect(menu("File")).toHaveAttribute("aria-haspopup", "menu")
      expect(menu("File")).toHaveAttribute("aria-expanded", "false")
      await user.click(menu("File"))
      await act(settle)
      expect(menu("File")).toHaveAttribute("aria-expanded", "true")
      expect(screen.getByRole("menu")).toHaveAccessibleName("File")
    })

    it("says each name's place among the names, and keeps it while a menu is open", { tags: ["@enhancement"] }, async () => {
      const user = userEvent.setup()
      render(<Bar />)
      const places = () => ["File", "Edit", "View"].map((name) => `${menu(name).getAttribute("aria-posinset")} of ${menu(name).getAttribute("aria-setsize")}`)
      expect(places()).toEqual(["1 of 3", "2 of 3", "3 of 3"])
      await user.click(menu("File"))
      await act(settle)
      expect(openMenus()).toHaveLength(1)
      // Base UI's helpers are beside the name now; the count does not take them in.
      expect(bar().children.length).toBeGreaterThan(3)
      expect(places()).toEqual(["1 of 3", "2 of 3", "3 of 3"])
    })

    it("says vertical when the bar is a column", () => {
      render(<Bar orientation="vertical" />)
      expect(bar()).toHaveAttribute("aria-orientation", "vertical")
      expect(bar()).toHaveClass("data-[orientation=vertical]:flex-col")
    })

    it("warns in development when nothing names the bar", { tags: ["@enhancement"] }, async () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
      const { unmount } = render(
        <Menubar>
          <MenubarMenu>
            <MenubarTrigger>File</MenubarTrigger>
          </MenubarMenu>
        </Menubar>,
      )
      await act(settle)
      expect(warn.mock.calls.map((call) => String(call[0])).filter((text) => /Menubar: it has no name/.test(text))).toHaveLength(1)
      unmount()
      warn.mockClear()
      render(<Bar />)
      await act(settle)
      expect(warn.mock.calls.map((call) => String(call[0])).filter((text) => /Menubar/.test(text))).toHaveLength(0)
      warn.mockRestore()
    })

    it("keeps shadcn's data-slots on the bar and on every part of a menu", async () => {
      const user = userEvent.setup()
      render(
        <Menubar aria-label="Parts">
          <MenubarMenu>
            <MenubarTrigger>All</MenubarTrigger>
            <MenubarContent>
              <MenubarGroup>
                <MenubarLabel>Group</MenubarLabel>
                <MenubarItem>
                  Item <MenubarShortcut>F2</MenubarShortcut>
                </MenubarItem>
                <MenubarLinkItem href="#docs">Link</MenubarLinkItem>
              </MenubarGroup>
              <MenubarSeparator />
              <MenubarCheckboxItem checked>Check</MenubarCheckboxItem>
              <MenubarRadioGroup value="a">
                <MenubarRadioItem value="a">Radio</MenubarRadioItem>
              </MenubarRadioGroup>
              <MenubarSub>
                <MenubarSubTrigger>More</MenubarSubTrigger>
                <MenubarSubContent>
                  <MenubarItem>Deep</MenubarItem>
                </MenubarSubContent>
              </MenubarSub>
            </MenubarContent>
          </MenubarMenu>
        </Menubar>,
      )
      expect(bar()).toHaveAttribute("data-slot", "menubar")
      await user.click(menu("All"))
      await act(settle)
      for (const slot of ["menubar-content", "menubar-group", "menubar-label", "menubar-item", "menubar-shortcut", "menubar-link-item", "menubar-separator", "menubar-checkbox-item", "menubar-radio-group", "menubar-radio-item", "menubar-sub-trigger"]) {
        expect(document.querySelector(`[data-slot=${slot}]`), slot).toBeInTheDocument()
      }
    })

    it("names the keys of a MenubarShortcut on its item and hides the text", async () => {
      const user = userEvent.setup()
      render(<Bar />)
      await user.click(menu("File"))
      await act(settle)
      expect(item("New tab")).toHaveAttribute("aria-keyshortcuts", "Meta+T")
      expect(item("New tab").querySelector("[data-slot=menubar-shortcut]")).toHaveAttribute("aria-hidden", "true")
    })
  })

  describe("keyboard in the bar", () => {
    it("takes one Tab stop: Tab reaches the first menu and the next Tab leaves the bar", async () => {
      const user = userEvent.setup()
      render(<Bar />)
      await user.tab()
      await user.tab()
      expect(menu("File")).toHaveFocus()
      await user.tab()
      expect(screen.getByRole("button", { name: "After" })).toHaveFocus()
    })

    it("comes back to the menu that last had focus", async () => {
      const user = userEvent.setup()
      render(<Bar />)
      await user.tab()
      await user.tab()
      await press(user, "{ArrowRight}")
      expect(menu("Edit")).toHaveFocus()
      await user.tab()
      await user.tab({ shift: true })
      expect(menu("Edit")).toHaveFocus()
    })

    it("moves between the menus with Arrow Right and Arrow Left, round at the ends", async () => {
      const user = userEvent.setup()
      render(<Bar />)
      menu("File").focus()
      await press(user, "{ArrowRight}")
      expect(menu("Edit")).toHaveFocus()
      await press(user, "{ArrowRight}{ArrowRight}")
      expect(menu("File")).toHaveFocus()
      await press(user, "{ArrowLeft}")
      expect(menu("View")).toHaveFocus()
      expect(openMenus()).toHaveLength(0)
    })

    it("goes to the first and the last menu with Home and End", async () => {
      const user = userEvent.setup()
      render(<Bar />)
      menu("Edit").focus()
      await press(user, "{End}")
      expect(menu("View")).toHaveFocus()
      await press(user, "{Home}")
      expect(menu("File")).toHaveFocus()
    })

    it("opens a menu with Arrow Down and puts focus on its first item", async () => {
      const user = userEvent.setup()
      render(<Bar />)
      menu("File").focus()
      await press(user, "{ArrowDown}")
      expect(openMenus()).toHaveLength(1)
      await waitFor(() => expect(item("New tab")).toHaveFocus())
    })

    it("opens a menu with Enter and with Space", async () => {
      const user = userEvent.setup()
      render(<Bar />)
      menu("Edit").focus()
      await press(user, "{Enter}")
      await waitFor(() => expect(item("Undo")).toHaveFocus())
      await press(user, "{Escape}")
      expect(openMenus()).toHaveLength(0)
      expect(menu("Edit")).toHaveFocus()
      await press(user, " ")
      await waitFor(() => expect(item("Undo")).toHaveFocus())
    })

    it("keeps a disabled menu in the arrow order, dimmed and shut", { tags: ["@enhancement"] }, async () => {
      const user = userEvent.setup()
      render(<Bar disabledEdit />)
      menu("File").focus()
      await press(user, "{ArrowRight}")
      expect(menu("Edit")).toHaveFocus()
      expect(menu("Edit")).toHaveAttribute("aria-disabled", "true")
      await press(user, "{ArrowDown}")
      await press(user, "{Enter}")
      expect(openMenus()).toHaveLength(0)
      await press(user, "{ArrowRight}")
      expect(menu("View")).toHaveFocus()
      await press(user, "{ArrowLeft}")
      expect(menu("Edit")).toHaveFocus()
    })

    it("turns the arrows round under a right-to-left provider", async () => {
      const user = userEvent.setup()
      render(
        <DirectionProvider direction="rtl">
          <div dir="rtl">
            <Bar />
          </div>
        </DirectionProvider>,
      )
      menu("File").focus()
      await press(user, "{ArrowLeft}")
      expect(menu("Edit")).toHaveFocus()
      await press(user, "{ArrowRight}")
      expect(menu("File")).toHaveFocus()
    })
  })

  describe("keyboard in an open menu", () => {
    // Arrow Left back to the menu before works in Chrome (measured: from the menu and from
    // an item) and not in jsdom, so it is owed to e2e/menubar.spec.ts.
    it("moves from an open menu to the next one with Arrow Right", async () => {
      const user = userEvent.setup()
      render(<Bar />)
      menu("File").focus()
      await press(user, "{ArrowDown}")
      await waitFor(() => expect(item("New tab")).toHaveFocus())
      await press(user, "{ArrowRight}")
      await waitFor(() => expect(menu("Edit")).toHaveAttribute("aria-expanded", "true"))
      expect(menu("File")).toHaveAttribute("aria-expanded", "false")
      expect(openMenus()).toHaveLength(1)
      // Focus is in the menu that opened (on the menu itself: Arrow Down takes its first item).
      await waitFor(() => expect(screen.getByRole("menu", { name: "Edit" }).contains(document.activeElement)).toBe(true))
      await press(user, "{ArrowDown}")
      await waitFor(() => expect(item("Undo")).toHaveFocus())
    })

    it("opens a submenu with Arrow Right on its row, and Arrow Left closes only that submenu", async () => {
      const user = userEvent.setup()
      render(<Bar />)
      menu("File").focus()
      await press(user, "{ArrowDown}")
      await waitFor(() => expect(item("New tab")).toHaveFocus())
      await press(user, "{ArrowDown}")
      expect(item("Share")).toHaveFocus()
      await press(user, "{ArrowRight}")
      await waitFor(() => expect(item("Email a link")).toHaveFocus())
      expect(menu("File")).toHaveAttribute("aria-expanded", "true")
      await press(user, "{ArrowLeft}")
      await waitFor(() => expect(item("Share")).toHaveFocus())
      expect(openMenus()).toHaveLength(1)
    })

    it("closes the menu on Escape and returns focus to its name in the bar", async () => {
      const user = userEvent.setup()
      render(<Bar />)
      menu("View").focus()
      await press(user, "{ArrowDown}")
      await waitFor(() => expect(item("Zoom in")).toHaveFocus())
      await press(user, "{Escape}")
      expect(openMenus()).toHaveLength(0)
      expect(menu("View")).toHaveFocus()
    })

    it("runs an item, closes the menu and returns focus to the bar", async () => {
      const user = userEvent.setup()
      const onClick = vi.fn()
      render(
        <Menubar aria-label="Document">
          <MenubarMenu>
            <MenubarTrigger>File</MenubarTrigger>
            <MenubarContent>
              <MenubarItem onClick={onClick}>Print</MenubarItem>
            </MenubarContent>
          </MenubarMenu>
        </Menubar>,
      )
      menu("File").focus()
      await press(user, "{ArrowDown}")
      await waitFor(() => expect(item("Print")).toHaveFocus())
      await press(user, "{Enter}")
      expect(onClick).toHaveBeenCalledTimes(1)
      expect(openMenus()).toHaveLength(0)
      expect(menu("File")).toHaveFocus()
    })
  })

  describe("pointer", () => {
    it("opens a menu on a click and closes it on the next", async () => {
      const user = userEvent.setup()
      render(<Bar />)
      await user.click(menu("File"))
      await act(settle)
      expect(openMenus()).toHaveLength(1)
      await user.click(menu("File"))
      await act(settle)
      expect(openMenus()).toHaveLength(0)
    })

    it("turns every menu off with disabled on the bar", async () => {
      const user = userEvent.setup()
      render(<Bar disabled />)
      await user.click(menu("File"))
      await act(settle)
      expect(openMenus()).toHaveLength(0)
      expect(menu("File")).toHaveAttribute("aria-disabled", "true")
    })
  })

  describe("look", () => {
    it("draws the bar on Toolbar's outlined surface, 4 inside, as wide as its menus", () => {
      render(<Bar />)
      expect(bar()).toHaveClass("flex", "w-max", "items-center", "gap-1", "rounded-xl", "bg-outline-fill", "p-1", "inset-ring", "inset-ring-outline-border", "forced-colors:border")
    })

    it("sits in a scroller that holds one row to the page and fades the edge that hides a menu", { tags: ["@enhancement"] }, () => {
      render(<Bar />)
      const scroller = bar().parentElement!
      expect(scroller).toHaveAttribute("data-slot", "menubar-scroller")
      expect(scroller).toHaveAttribute("data-fade", "none")
      expect(scroller).toHaveClass("data-[orientation=horizontal]:overflow-x-auto", "[scrollbar-width:none]", "not-data-[fade=none]:[mask-image:var(--menubar-fade)]")
      expect(bar()).not.toHaveClass("flex-wrap")
    })

    it("draws each name as a small ghost Button", () => {
      render(<Bar />)
      for (const name of ["File", "Edit", "View"]) {
        expect(menu(name)).toHaveAttribute("data-variant", "ghost")
        expect(menu(name)).toHaveAttribute("data-size", "sm")
        expect(menu(name)).toHaveAttribute("data-menubar-trigger")
      }
    })

    it("opens Dropdown Menu's surface under the bar, its start edge on the bar's", async () => {
      const user = userEvent.setup()
      render(<Bar />)
      await user.click(menu("File"))
      await act(settle)
      const popup = screen.getByRole("menu")
      expect(popup).toHaveAttribute("data-slot", "menubar-content")
      expect(popup).toHaveAttribute("data-side", "bottom")
      expect(popup).toHaveAttribute("data-align", "start")
      expect(popup).toHaveClass("rounded-lg", "bg-popover", "ring-1", "ring-hairline", "shadow-(--popover-shadow)")
    })

    it("merges a className on the bar and on a name, string or function", () => {
      render(
        <Menubar aria-label="Document" className={() => "from-a-function"}>
          <MenubarMenu>
            <MenubarTrigger className="px-4">File</MenubarTrigger>
          </MenubarMenu>
        </Menubar>,
      )
      expect(bar()).toHaveClass("from-a-function", "flex")
      expect(menu("File")).toHaveClass("px-4", "shrink-0")
    })
  })

  describe("examples", () => {
    it("the demo has three menus, a disabled item and a submenu", async () => {
      const user = userEvent.setup()
      render(<MenubarDemo />)
      expect(within(bar()).getAllByRole("menuitem")).toHaveLength(3)
      await user.click(menu("File"))
      await act(settle)
      expect(item("New private window")).toHaveAttribute("aria-disabled", "true")
      expect(item("Share")).toHaveAttribute("aria-haspopup", "menu")
      expect(item("Print")).toHaveAttribute("aria-keyshortcuts", "Meta+P")
    })

    it("the check items example changes a setting and keeps the menu open", async () => {
      const user = userEvent.setup()
      render(<MenubarCheckbox />)
      await user.click(menu("View"))
      await act(settle)
      const urls = screen.getByRole("menuitemcheckbox", { name: "Show full addresses" })
      expect(urls).toHaveAttribute("aria-checked", "false")
      await user.click(urls)
      expect(urls).toHaveAttribute("aria-checked", "true")
      expect(openMenus()).toHaveLength(1)
    })

    it("the radio items example picks one profile", async () => {
      const user = userEvent.setup()
      render(<MenubarRadio />)
      await user.click(menu("Profiles"))
      await act(settle)
      expect(screen.getByRole("menuitemradio", { name: "Work" })).toHaveAttribute("aria-checked", "true")
      await user.click(screen.getByRole("menuitemradio", { name: "Guest" }))
      expect(screen.getByRole("menuitemradio", { name: "Guest" })).toHaveAttribute("aria-checked", "true")
      expect(screen.getByRole("menuitemradio", { name: "Work" })).toHaveAttribute("aria-checked", "false")
    })

    it("the icons example ends with a destructive item", async () => {
      const user = userEvent.setup()
      render(<MenubarIcons />)
      await user.click(menu("File"))
      await act(settle)
      expect(item("Delete")).toHaveAttribute("data-variant", "destructive")
      expect(item("Save").querySelector("svg")).toBeInTheDocument()
    })

    it("the right-to-left example is Arabic, with its menus in the same direction", async () => {
      const user = userEvent.setup()
      render(<MenubarRtl />)
      expect(bar()).toHaveAttribute("dir", "rtl")
      expect(bar()).toHaveAttribute("lang", "ar")
      await user.click(menu("ملف"))
      await act(settle)
      const popup = screen.getByRole("menu")
      expect(popup).toHaveAttribute("dir", "rtl")
      expect(popup.parentElement).toHaveAttribute("dir", "rtl")
    })
  })

  describe("accessibility checks", () => {
    it("has no axe violations in any example, closed and with its first menu open", async () => {
      for (const Example of [MenubarDemo, MenubarCheckbox, MenubarRadio, MenubarIcons, MenubarRtl]) {
        const user = userEvent.setup()
        const { container, unmount } = render(<Example />)
        await expectNoA11yViolations(container)
        await user.click(within(bar()).getAllByRole("menuitem")[0])
        await act(settle)
        await expectNoA11yViolations(screen.getByRole("menu"))
        unmount()
      }
    })
  })
})
