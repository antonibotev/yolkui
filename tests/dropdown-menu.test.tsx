import * as React from "react"
import { act, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { DirectionProvider } from "@base-ui/react/direction-provider"
import { describe, expect, it, vi } from "vitest"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuLinkItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import DropdownMenuCheckboxesExample from "@/components/examples/dropdown-menu-checkboxes"
import DropdownMenuDemoExample from "@/components/examples/dropdown-menu-demo"
import DropdownMenuDisabledExample from "@/components/examples/dropdown-menu-disabled"
import DropdownMenuLinksExample from "@/components/examples/dropdown-menu-links"
import DropdownMenuToolbarExample from "@/components/examples/dropdown-menu-toolbar"
import { expectNoA11yViolations } from "./a11y"
import { settle } from "./patterns/input"

type User = ReturnType<typeof userEvent.setup>

function Menu({ onRename, onDelete, onInbox }: { onRename?: () => void; onDelete?: () => void; onInbox?: () => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline" />}>Options</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuGroup>
          <DropdownMenuLabel>Project</DropdownMenuLabel>
          <DropdownMenuItem onClick={onRename}>
            Rename
            <DropdownMenuShortcut>F2</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuItem>
            Duplicate
            <DropdownMenuShortcut>⇧⌘D</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuItem disabled>Archive</DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>Move to</DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuItem onClick={onInbox}>Inbox</DropdownMenuItem>
            <DropdownMenuItem>Spam</DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onClick={onDelete}>
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

// A menu of every kind of item, after a button and before another, for Tab.
function Mixed() {
  return (
    <>
      <button type="button">Before</button>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="outline" />}>View</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuCheckboxItem defaultChecked>Status bar</DropdownMenuCheckboxItem>
          <DropdownMenuCheckboxItem>Panel</DropdownMenuCheckboxItem>
          <DropdownMenuSeparator />
          <DropdownMenuRadioGroup defaultValue="compact">
            <DropdownMenuLabel>Density</DropdownMenuLabel>
            <DropdownMenuRadioItem value="compact">Compact</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="comfortable">Comfortable</DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem>Reset</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <button type="button">After</button>
    </>
  )
}

const focused = () => document.activeElement?.textContent ?? ""
const menus = () => screen.queryAllByRole("menu")

/** Keys pressed one by one, each left to settle (Base UI moves focus a frame later). */
async function press(user: User, ...keys: string[]) {
  for (const key of keys) {
    await user.keyboard(key)
    await act(settle)
  }
}

/** Focuses the trigger and opens the menu with a key. */
async function openWith(user: User, name: string, key = "{Enter}") {
  screen.getByRole("button", { name }).focus()
  await press(user, key)
  await screen.findByRole("menu")
}

async function closed() {
  await waitFor(() => expect(menus()).toEqual([]))
}

describe("Dropdown Menu", () => {
  describe("opening and closing", () => {
    it("opens a menu from its trigger, which stays lit while open", async () => {
      const user = userEvent.setup()
      render(<Menu />)
      const trigger = screen.getByRole("button", { name: "Options" })
      await user.click(trigger)
      const menu = await screen.findByRole("menu")
      expect(menu).toHaveAttribute("data-slot", "dropdown-menu-content")
      expect(trigger).toHaveAttribute("data-popup-open")
      // Button keeps its hover fill while the menu is open.
      expect(trigger.className).toContain("aria-expanded:bg-accent")
    })

    it("opens with Enter on the first item", async () => {
      const user = userEvent.setup()
      render(<Menu />)
      await openWith(user, "Options", "{Enter}")
      expect(focused()).toMatch(/^Rename/)
    })

    it("opens with Space on the first item", async () => {
      const user = userEvent.setup()
      render(<Menu />)
      await openWith(user, "Options", " ")
      expect(focused()).toMatch(/^Rename/)
    })

    it("opens with Down Arrow on the first item", async () => {
      const user = userEvent.setup()
      render(<Menu />)
      await openWith(user, "Options", "{ArrowDown}")
      expect(focused()).toMatch(/^Rename/)
    })

    it("opens with Up Arrow on the last item", async () => {
      const user = userEvent.setup()
      render(<Menu />)
      await openWith(user, "Options", "{ArrowUp}")
      expect(focused()).toBe("Delete")
    })

    it("runs an item's action and closes", async () => {
      const user = userEvent.setup()
      const onRename = vi.fn()
      render(<Menu onRename={onRename} />)
      await user.click(screen.getByRole("button", { name: "Options" }))
      await user.click(await screen.findByRole("menuitem", { name: "Rename" }))
      expect(onRename).toHaveBeenCalledOnce()
      await closed()
    })

    it("runs the focused item with Enter, closes, and returns focus to the trigger", async () => {
      const user = userEvent.setup()
      const onDelete = vi.fn()
      render(<Menu onDelete={onDelete} />)
      await openWith(user, "Options", "{ArrowUp}")
      await press(user, "{Enter}")
      expect(onDelete).toHaveBeenCalledOnce()
      await closed()
      expect(screen.getByRole("button", { name: "Options" })).toHaveFocus()
    })

    it("runs the focused item with Space and closes", async () => {
      const user = userEvent.setup()
      const onRename = vi.fn()
      render(<Menu onRename={onRename} />)
      await openWith(user, "Options")
      await press(user, " ")
      expect(onRename).toHaveBeenCalledOnce()
      await closed()
    })

    it("closes on Escape and returns focus to the trigger", async () => {
      const user = userEvent.setup()
      render(<Menu />)
      await openWith(user, "Options")
      await press(user, "{ArrowDown}", "{Escape}")
      await closed()
      expect(screen.getByRole("button", { name: "Options" })).toHaveFocus()
    })

    it("closes on Tab, focus moving on to what follows the trigger", async () => {
      const user = userEvent.setup()
      render(<Mixed />)
      await openWith(user, "View")
      await user.tab()
      await act(settle)
      await closed()
      expect(screen.getByRole("button", { name: "After" })).toHaveFocus()
    })

    it("closes on Shift+Tab, focus going back to the trigger", async () => {
      const user = userEvent.setup()
      render(<Mixed />)
      await openWith(user, "View")
      await user.tab({ shift: true })
      await act(settle)
      await closed()
      expect(screen.getByRole("button", { name: "View" })).toHaveFocus()
    })

    it("closes on a second click on its trigger", async () => {
      const user = userEvent.setup()
      render(<Menu />)
      const trigger = screen.getByRole("button", { name: "Options" })
      await user.click(trigger)
      await screen.findByRole("menu")
      await user.click(trigger)
      await closed()
    })

    it("closes on a click outside", async () => {
      const user = userEvent.setup()
      render(<Mixed />)
      await user.click(screen.getByRole("button", { name: "View" }))
      await screen.findByRole("menu")
      await user.click(document.body)
      await closed()
    })

    it("follows open when controlled and reports each change with onOpenChange, saying why", async () => {
      const user = userEvent.setup()
      const reasons: string[] = []
      function Controlled() {
        const [open, setOpen] = React.useState(false)
        return (
          <DropdownMenu
            open={open}
            onOpenChange={(next, details) => {
              reasons.push(`${next} ${details.reason}`)
              setOpen(next)
            }}
          >
            <DropdownMenuTrigger>Open</DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem>Rename</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )
      }
      render(<Controlled />)
      await user.click(screen.getByRole("button", { name: "Open" }))
      await screen.findByRole("menu")
      await press(user, "{Escape}")
      await closed()
      expect(reasons).toEqual(["true trigger-press", "false escape-key"])
    })
  })

  describe("keyboard in the menu", () => {
    it("moves focus down and up with the arrow keys, wrapping at either end", async () => {
      const user = userEvent.setup()
      render(<Menu />)
      await openWith(user, "Options")
      await press(user, "{ArrowDown}")
      expect(focused()).toMatch(/^Duplicate/)
      await press(user, "{ArrowUp}", "{ArrowUp}")
      expect(focused()).toBe("Delete")
      await press(user, "{ArrowDown}")
      expect(focused()).toMatch(/^Rename/)
    })

    it("moves focus to the first and last item with Home and End", async () => {
      const user = userEvent.setup()
      render(<Menu />)
      await openWith(user, "Options")
      await press(user, "{End}")
      expect(focused()).toBe("Delete")
      await press(user, "{Home}")
      expect(focused()).toMatch(/^Rename/)
    })

    it("jumps to the next item starting with a typed letter", async () => {
      const user = userEvent.setup()
      render(<Menu />)
      await openWith(user, "Options")
      await press(user, "d")
      expect(focused()).toMatch(/^Duplicate/)
      // After a pause the same letter goes on to the next match.
      await act(() => new Promise((resolve) => setTimeout(resolve, 800)))
      await press(user, "d")
      expect(focused()).toBe("Delete")
    })

    it("does nothing on Right Arrow on an item with no submenu", async () => {
      const user = userEvent.setup()
      render(<Menu />)
      await openWith(user, "Options")
      await press(user, "{ArrowRight}")
      expect(focused()).toMatch(/^Rename/)
      expect(menus()).toHaveLength(1)
    })

    it("keeps its items out of the page's Tab order: one roving tabindex, the rest -1", async () => {
      const user = userEvent.setup()
      render(<Menu />)
      await openWith(user, "Options")
      await press(user, "{ArrowDown}")
      const items = screen.getAllByRole("menuitem")
      // Base UI gives the focused item 0 and every other -1; Tab leaves the menu (above).
      expect(items.map((item) => item.getAttribute("tabindex"))).toEqual(["-1", "0", "-1", "-1", "-1"])
      expect(screen.getByRole("menu")).toHaveAttribute("tabindex", "-1")
    })

    it("never focuses a separator: the arrows pass over it", async () => {
      const user = userEvent.setup()
      render(<Menu />)
      await openWith(user, "Options")
      const separator = screen.getByRole("separator")
      expect(separator).not.toHaveAttribute("tabindex")
      await press(user, "{End}", "{ArrowUp}")
      expect(focused()).toBe("Move to")
    })
  })

  describe("submenus", () => {
    it("opens a submenu with ArrowRight, its row lit, and closes it with ArrowLeft", async () => {
      const user = userEvent.setup()
      render(<Menu />)
      await user.click(screen.getByRole("button", { name: "Options" }))
      const moveTo = await screen.findByRole("menuitem", { name: "Move to" })
      expect(moveTo.querySelector("svg")).toBeInTheDocument()
      moveTo.focus()
      await user.keyboard("{ArrowRight}")
      await waitFor(() => expect(screen.getByRole("menuitem", { name: "Inbox" })).toHaveFocus())
      expect(moveTo).toHaveAttribute("data-popup-open")
      expect(document.querySelector("[data-slot=dropdown-menu-sub-content]")).toBeInTheDocument()
      await user.keyboard("{ArrowLeft}")
      await waitFor(() => expect(moveTo).toHaveFocus())
      await waitFor(() => expect(menus()).toHaveLength(1))
    })

    it("opens a submenu with Enter and with Space on its first item", async () => {
      const user = userEvent.setup()
      render(<Menu />)
      await openWith(user, "Options")
      for (const key of ["{Enter}", " "]) {
        screen.getByRole("menuitem", { name: "Move to" }).focus()
        await press(user, key)
        expect(focused()).toBe("Inbox")
        await press(user, "{ArrowLeft}")
        await waitFor(() => expect(menus()).toHaveLength(1))
      }
    })

    it("runs a submenu's item and closes every menu", async () => {
      const user = userEvent.setup()
      const onInbox = vi.fn()
      render(<Menu onInbox={onInbox} />)
      await openWith(user, "Options")
      screen.getByRole("menuitem", { name: "Move to" }).focus()
      await press(user, "{ArrowRight}", "{Enter}")
      expect(onInbox).toHaveBeenCalledOnce()
      await closed()
      expect(screen.getByRole("button", { name: "Options" })).toHaveFocus()
    })

    it("closes only the submenu on Escape, focus back on its row", async () => {
      const user = userEvent.setup()
      render(<Menu />)
      await openWith(user, "Options")
      screen.getByRole("menuitem", { name: "Move to" }).focus()
      await press(user, "{ArrowRight}", "{Escape}")
      await waitFor(() => expect(menus()).toHaveLength(1))
      expect(focused()).toBe("Move to")
    })

    it("closes every menu on Tab from a submenu", async () => {
      const user = userEvent.setup()
      render(
        <>
          <Menu />
          <button type="button">After</button>
        </>,
      )
      await openWith(user, "Options")
      screen.getByRole("menuitem", { name: "Move to" }).focus()
      await press(user, "{ArrowRight}")
      await user.tab()
      await act(settle)
      await closed()
      expect(screen.getByRole("button", { name: "After" })).toHaveFocus()
    })

    it("says its row opens a menu and whether it is open", async () => {
      const user = userEvent.setup()
      render(<Menu />)
      await openWith(user, "Options")
      const moveTo = screen.getByRole("menuitem", { name: "Move to" })
      expect(moveTo).toHaveAttribute("aria-haspopup", "menu")
      expect(moveTo).toHaveAttribute("aria-expanded", "false")
      moveTo.focus()
      await press(user, "{ArrowRight}")
      expect(moveTo).toHaveAttribute("aria-expanded", "true")
      const sub = screen.getAllByRole("menu")[1]
      expect(sub).toHaveAttribute("aria-labelledby", moveTo.id)
    })

    it("in RTL opens a submenu with ArrowLeft and closes it with ArrowRight", { tags: ["@enhancement"] }, async () => {
      const user = userEvent.setup()
      render(
        <DirectionProvider direction="rtl">
          <div dir="rtl">
            <Menu />
          </div>
        </DirectionProvider>,
      )
      await openWith(user, "Options")
      screen.getByRole("menuitem", { name: "Move to" }).focus()
      await press(user, "{ArrowRight}")
      expect(menus()).toHaveLength(1)
      await press(user, "{ArrowLeft}")
      expect(focused()).toBe("Inbox")
      await press(user, "{ArrowRight}")
      await waitFor(() => expect(menus()).toHaveLength(1))
      expect(focused()).toBe("Move to")
    })
  })

  describe("checkbox and radio items", () => {
    it("toggles checkbox items without closing and picks one radio item", async () => {
      const user = userEvent.setup()
      render(<DropdownMenuCheckboxesExample />)
      await user.click(screen.getByRole("button", { name: "View" }))
      const activity = await screen.findByRole("menuitemcheckbox", { name: "Activity bar" })
      expect(activity).toHaveAttribute("aria-checked", "false")
      await user.click(activity)
      expect(activity).toHaveAttribute("aria-checked", "true")
      expect(screen.getByRole("menu")).toBeInTheDocument()
      // The check sits at the start, before the text.
      expect(activity.firstElementChild?.querySelector("svg")).toBeInTheDocument()
      expect(activity.firstChild).toBe(activity.firstElementChild)
      const comfortable = screen.getByRole("menuitemradio", { name: "Comfortable" })
      await user.click(comfortable)
      expect(comfortable).toHaveAttribute("aria-checked", "true")
      expect(screen.getByRole("menuitemradio", { name: "Compact" })).toHaveAttribute("aria-checked", "false")
    })

    it("toggles the focused checkbox item with Space and stays open", async () => {
      const user = userEvent.setup()
      render(<Mixed />)
      await openWith(user, "View")
      const status = screen.getByRole("menuitemcheckbox", { name: "Status bar" })
      expect(status).toHaveAttribute("aria-checked", "true")
      await press(user, " ")
      expect(status).toHaveAttribute("aria-checked", "false")
      expect(menus()).toHaveLength(1)
      expect(status).toHaveFocus()
    })

    it("toggles the focused checkbox item with Enter and stays open, as a click does", { tags: ["@enhancement"] }, async () => {
      const user = userEvent.setup()
      render(<Mixed />)
      await openWith(user, "View")
      await press(user, "{ArrowDown}", "{Enter}")
      expect(screen.getByRole("menuitemcheckbox", { name: "Panel" })).toHaveAttribute("aria-checked", "true")
      expect(menus()).toHaveLength(1)
    })

    it("checks the focused radio item with Space, unchecks the others, and stays open", async () => {
      const user = userEvent.setup()
      render(<Mixed />)
      await openWith(user, "View")
      const comfortable = screen.getByRole("menuitemradio", { name: "Comfortable" })
      comfortable.focus()
      await press(user, " ")
      expect(comfortable).toHaveAttribute("aria-checked", "true")
      expect(screen.getByRole("menuitemradio", { name: "Compact" })).toHaveAttribute("aria-checked", "false")
      expect(menus()).toHaveLength(1)
    })

    it("holds radio items in a group named by its label", async () => {
      const user = userEvent.setup()
      render(<Mixed />)
      await openWith(user, "View")
      const group = screen.getByRole("group", { name: "Density" })
      expect(group).toContainElement(screen.getByRole("menuitemradio", { name: "Compact" }))
    })
  })

  describe("disabled", () => {
    it("keeps a disabled item focusable but inert", async () => {
      const user = userEvent.setup()
      const onRename = vi.fn()
      render(
        <DropdownMenu>
          <DropdownMenuTrigger>Open</DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem disabled onClick={onRename}>
              Archive
            </DropdownMenuItem>
            <DropdownMenuItem>Rename</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>,
      )
      await user.click(screen.getByRole("button", { name: "Open" }))
      const archive = await screen.findByRole("menuitem", { name: "Archive" })
      expect(archive).toHaveAttribute("aria-disabled", "true")
      expect(archive).toHaveAttribute("data-disabled")
      await user.click(archive)
      expect(onRename).not.toHaveBeenCalled()
      expect(screen.getByRole("menu")).toBeInTheDocument()
      archive.focus()
      await press(user, "{Enter}", " ")
      expect(onRename).not.toHaveBeenCalled()
      expect(menus()).toHaveLength(1)
    })

    it("reaches a disabled item with the arrow keys", async () => {
      const user = userEvent.setup()
      render(<Menu />)
      await openWith(user, "Options")
      await press(user, "{ArrowDown}", "{ArrowDown}")
      expect(focused()).toBe("Archive")
    })

    it("a disabled trigger stays focusable and never opens", { tags: ["@enhancement"] }, async () => {
      const user = userEvent.setup()
      render(
        <>
          <button type="button">Before</button>
          <DropdownMenu>
            <DropdownMenuTrigger disabled render={<Button variant="outline" />}>
              Options
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem>Rename</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </>,
      )
      screen.getByRole("button", { name: "Before" }).focus()
      await user.tab()
      const trigger = screen.getByRole("button", { name: "Options" })
      expect(trigger).toHaveFocus()
      expect(trigger).toHaveAttribute("aria-disabled", "true")
      for (const key of ["{Enter}", " ", "{ArrowDown}"]) await press(user, key)
      await user.click(trigger)
      expect(menus()).toEqual([])
    })

    it("takes a Tooltip on a disabled trigger that says why, read with it", { tags: ["@enhancement"] }, async () => {
      const user = userEvent.setup()
      function Trigger(props: React.ComponentProps<"button">) {
        return (
          <DropdownMenu>
            <DropdownMenuTrigger {...props} disabled render={<Button variant="outline" />}>
              Share
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem>Copy link</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )
      }
      render(
        <Tooltip>
          <TooltipTrigger render={<Trigger />} />
          <TooltipContent>Only owners can share</TooltipContent>
        </Tooltip>,
      )
      const trigger = screen.getByRole("button", { name: "Share" })
      expect(trigger).toHaveAccessibleDescription("Only owners can share")
      expect(trigger).toHaveAttribute("aria-haspopup", "menu")
      await user.click(trigger)
      expect(menus()).toEqual([])
    })

    it("never opens a disabled submenu", async () => {
      const user = userEvent.setup()
      render(
        <DropdownMenu>
          <DropdownMenuTrigger>Open</DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuSub disabled>
              <DropdownMenuSubTrigger>Move to</DropdownMenuSubTrigger>
              <DropdownMenuSubContent>
                <DropdownMenuItem>Inbox</DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
          </DropdownMenuContent>
        </DropdownMenu>,
      )
      await openWith(user, "Open")
      expect(focused()).toBe("Move to")
      expect(screen.getByRole("menuitem", { name: "Move to" })).toHaveAttribute("aria-disabled", "true")
      await press(user, "{ArrowRight}", "{Enter}")
      expect(menus()).toHaveLength(1)
    })
  })

  describe("structure", () => {
    it("is a button that says it opens a menu, whether it is open, and which menu", async () => {
      const user = userEvent.setup()
      render(<Menu />)
      const trigger = screen.getByRole("button", { name: "Options" })
      expect(trigger.tagName).toBe("BUTTON")
      expect(trigger).toHaveAttribute("aria-haspopup", "menu")
      expect(trigger).toHaveAttribute("aria-expanded", "false")
      await user.click(trigger)
      const menu = await screen.findByRole("menu")
      expect(trigger).toHaveAttribute("aria-expanded", "true")
      expect(trigger).toHaveAttribute("aria-controls", menu.id)
      await press(user, "{Escape}")
      await closed()
      expect(trigger).toHaveAttribute("aria-expanded", "false")
    })

    it("opens a vertical menu named by its trigger", async () => {
      const user = userEvent.setup()
      render(<Menu />)
      await user.click(screen.getByRole("button", { name: "Options" }))
      const menu = await screen.findByRole("menu", { name: "Options" })
      expect(menu).not.toHaveAttribute("aria-orientation", "horizontal")
    })

    it("holds menuitem, menuitemcheckbox and menuitemradio items inside the menu, aria-checked when checked", async () => {
      const user = userEvent.setup()
      render(<Mixed />)
      await openWith(user, "View")
      const menu = screen.getByRole("menu")
      for (const role of ["menuitem", "menuitemcheckbox", "menuitemradio"] as const) {
        for (const item of screen.getAllByRole(role)) expect(menu).toContainElement(item)
      }
      expect(screen.getByRole("menuitemcheckbox", { name: "Status bar" })).toHaveAttribute("aria-checked", "true")
      expect(screen.getByRole("menuitemcheckbox", { name: "Panel" })).toHaveAttribute("aria-checked", "false")
      expect(screen.getByRole("menuitemradio", { name: "Compact" })).toHaveAttribute("aria-checked", "true")
    })

    it("divides groups with a horizontal separator", async () => {
      const user = userEvent.setup()
      render(<Mixed />)
      await openWith(user, "View")
      const separators = screen.getAllByRole("separator")
      expect(separators).toHaveLength(2)
      for (const separator of separators) expect(separator).toHaveAttribute("aria-orientation", "horizontal")
    })

    it("keeps the trigger's own slot when rendered as a Button, and sets its own otherwise", () => {
      render(
        <>
          <Menu />
          <DropdownMenu>
            <DropdownMenuTrigger>Open</DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem>Rename</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </>,
      )
      const options = screen.getByRole("button", { name: "Options" })
      expect(options).toHaveAttribute("data-slot", "button")
      expect(options).toHaveAttribute("data-variant", "outline")
      expect(screen.getByRole("button", { name: "Open" })).toHaveAttribute("data-slot", "dropdown-menu-trigger")
    })

    it("names a group by its label inside one, hides a stray label outside and warns about it", { tags: ["@enhancement"] }, async () => {
      const user = userEvent.setup()
      render(
        <DropdownMenu>
          <DropdownMenuTrigger>Open</DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuLabel>Loose</DropdownMenuLabel>
            <DropdownMenuGroup>
              <DropdownMenuLabel>Show</DropdownMenuLabel>
              <DropdownMenuCheckboxItem>Panel</DropdownMenuCheckboxItem>
            </DropdownMenuGroup>
            <DropdownMenuRadioGroup defaultValue="a">
              <DropdownMenuLabel inset>Density</DropdownMenuLabel>
              <DropdownMenuRadioItem value="a">Compact</DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>,
      )
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
      await user.click(screen.getByRole("button", { name: "Open" }))
      expect(await screen.findByRole("group", { name: "Show" })).toBeInTheDocument()
      // One warning, for the loose label only; the grouped ones are named groups.
      expect(warn).toHaveBeenCalledTimes(1)
      expect(warn.mock.calls[0][0]).toMatch(/outside a DropdownMenuGroup/)
      // Said once per page load: opening the menu again says nothing more.
      await user.keyboard("{Escape}")
      await closed()
      await user.click(screen.getByRole("button", { name: "Open" }))
      await screen.findByRole("menu")
      expect(warn).toHaveBeenCalledTimes(1)
      warn.mockRestore()
      expect(screen.getByRole("group", { name: "Density" })).toBeInTheDocument()
      const loose = screen.getByText("Loose")
      expect(loose).toHaveAttribute("aria-hidden", "true")
      expect(screen.getByText("Density")).toHaveAttribute("data-inset")
    })

    it("renders a link item as a real link that closes the menu", { tags: ["@enhancement"] }, async () => {
      const user = userEvent.setup()
      render(<DropdownMenuLinksExample />)
      await user.click(screen.getByRole("button", { name: "Guides" }))
      const cli = await screen.findByRole("menuitem", { name: "CLI" })
      expect(cli.tagName).toBe("A")
      expect(cli).toHaveAttribute("href", "/docs/cli")
      expect(cli).toHaveAttribute("data-slot", "dropdown-menu-link-item")
      // jsdom does not navigate; stop it from trying, then check the menu closes.
      cli.addEventListener("click", (event) => event.preventDefault())
      await user.click(cli)
      await closed()
    })

    it("keeps a className given as a function of the state working", async () => {
      const user = userEvent.setup()
      render(
        <DropdownMenu>
          <DropdownMenuTrigger>Open</DropdownMenuTrigger>
          <DropdownMenuContent className={() => "custom-popup"}>
            <DropdownMenuCheckboxItem defaultChecked className={(state) => (state.checked ? "is-on" : "is-off")}>
              Panel
            </DropdownMenuCheckboxItem>
            <DropdownMenuItem className={(state) => (state.disabled ? "is-disabled" : "is-enabled")}>Rename</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>,
      )
      await user.click(screen.getByRole("button", { name: "Open" }))
      const menu = await screen.findByRole("menu")
      expect(menu).toHaveClass("custom-popup", "rounded-lg")
      const panel = screen.getByRole("menuitemcheckbox", { name: "Panel" })
      expect(panel).toHaveClass("is-on", "min-h-8")
      await user.click(panel)
      expect(panel).toHaveClass("is-off")
      expect(screen.getByRole("menuitem", { name: "Rename" })).toHaveClass("is-enabled", "min-h-8")
    })
  })

  describe("our parts", () => {
    it("draws a shortcut as hidden text and names the keys in aria-keyshortcuts", { tags: ["@enhancement"] }, async () => {
      const user = userEvent.setup()
      render(<Menu />)
      await user.click(screen.getByRole("button", { name: "Options" }))
      const duplicate = await screen.findByRole("menuitem", { name: "Duplicate" })
      expect(duplicate).toHaveAttribute("aria-keyshortcuts", "Shift+Meta+D")
      const shortcut = duplicate.querySelector("[data-slot=dropdown-menu-shortcut]")!
      expect(shortcut).toHaveAttribute("aria-hidden", "true")
      expect(shortcut).toHaveTextContent("⇧⌘D")
      expect(shortcut.querySelector("[data-slot=kbd]")).toHaveTextContent("⇧⌘D")
      const rename = screen.getByRole("menuitem", { name: "Rename" })
      expect(rename).toHaveAttribute("aria-keyshortcuts", "F2")
    })

    // On a page a server renders, a row's children arrive as references to components,
    // so no child is the DropdownMenuShortcut function itself. A component that draws
    // the shortcut stands in for that here: the keys are read from the row it draws.
    it("names the keys of a shortcut another component draws, as on a server-rendered page", { tags: ["@enhancement"] }, async () => {
      const user = userEvent.setup()
      function Keys({ keys }: { keys: string }) {
        return <DropdownMenuShortcut>{keys}</DropdownMenuShortcut>
      }
      function Counted() {
        const [count, setCount] = React.useState(1)
        return (
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button />}>Options</DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem closeOnClick={false} onClick={() => setCount(count + 1)}>
                Save <Keys keys={count === 1 ? "⌘S" : "⇧⌘S"} />
              </DropdownMenuItem>
              <DropdownMenuLinkItem href="#docs">
                Docs <Keys keys="F1" />
              </DropdownMenuLinkItem>
              <DropdownMenuItem>Plain</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )
      }
      render(<Counted />)
      await user.click(screen.getByRole("button", { name: "Options" }))
      const save = await screen.findByRole("menuitem", { name: "Save" })
      expect(save).toHaveAttribute("aria-keyshortcuts", "Meta+S")
      expect(screen.getByRole("menuitem", { name: "Docs" })).toHaveAttribute("aria-keyshortcuts", "F1")
      expect(screen.getByRole("menuitem", { name: "Plain" })).not.toHaveAttribute("aria-keyshortcuts")
      // The keys follow the shortcut when it changes.
      await user.click(save)
      expect(save).toHaveAttribute("aria-keyshortcuts", "Shift+Meta+S")
    })

    it("splits written-out shortcuts on + and keeps a given aria-keyshortcuts", { tags: ["@enhancement"] }, async () => {
      const user = userEvent.setup()
      render(
        <DropdownMenu>
          <DropdownMenuTrigger>Open</DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem>
              Search
              <DropdownMenuShortcut>Ctrl+K</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuItem aria-keyshortcuts="Control+P">
              Print
              <DropdownMenuShortcut>Ctrl P</DropdownMenuShortcut>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>,
      )
      await user.click(screen.getByRole("button", { name: "Open" }))
      const search = await screen.findByRole("menuitem", { name: "Search" })
      expect(search).toHaveAttribute("aria-keyshortcuts", "Control+K")
      expect(screen.getByRole("menuitem", { name: "Print" })).toHaveAttribute("aria-keyshortcuts", "Control+P")
    })

    it("marks the destructive item and leaves its highlight the usual gray", async () => {
      const user = userEvent.setup()
      render(<Menu />)
      await user.click(screen.getByRole("button", { name: "Options" }))
      const remove = await screen.findByRole("menuitem", { name: "Delete" })
      expect(remove).toHaveAttribute("data-variant", "destructive")
      expect(remove.className).toContain("data-highlighted:bg-accent")
      expect(remove.className).not.toMatch(/bg-destructive/)
    })

    it("puts a toolbar's menu button in the arrow order and opens it with ArrowDown", { tags: ["@enhancement"] }, async () => {
      const user = userEvent.setup()
      render(<DropdownMenuToolbarExample />)
      await user.tab()
      expect(screen.getByRole("button", { name: "Bold" })).toHaveFocus()
      await user.keyboard("{ArrowRight}{ArrowRight}{ArrowRight}")
      const more = screen.getByRole("button", { name: "More formatting" })
      expect(more).toHaveFocus()
      expect(more).toHaveAttribute("data-slot", "toolbar-button")
      await user.keyboard("{ArrowDown}")
      await screen.findByRole("menu")
      await waitFor(() => expect(screen.getByRole("menuitem", { name: "Strikethrough" })).toHaveFocus())
      await user.keyboard("{Escape}")
      await waitFor(() => expect(more).toHaveFocus())
    })

    it("is at least as wide as its trigger, a submenu at least 160", async () => {
      const user = userEvent.setup()
      render(<Menu />)
      await user.click(screen.getByRole("button", { name: "Options" }))
      const menu = await screen.findByRole("menu")
      expect(menu.className).toContain("min-w-[max(--spacing(40),var(--anchor-width))]")
      expect(menu.className).not.toMatch(/(^|\s)min-w-40(\s|$)/)
      const moveTo = screen.getByRole("menuitem", { name: "Move to" })
      moveTo.focus()
      await user.keyboard("{ArrowRight}")
      const sub = await waitFor(() => document.querySelector("[data-slot=dropdown-menu-sub-content]")!)
      expect(sub.className).toMatch(/(^|\s)min-w-40(\s|$)/)
      expect(sub.className).not.toContain("anchor-width")
    })

    it("ignores inset on checkbox and radio items, whose indicator column already lines them up", async () => {
      const user = userEvent.setup()
      render(
        <DropdownMenu>
          <DropdownMenuTrigger>Open</DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuCheckboxItem inset>Panel</DropdownMenuCheckboxItem>
            <DropdownMenuRadioGroup defaultValue="a">
              <DropdownMenuRadioItem value="a" inset>
                Compact
              </DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
            <DropdownMenuItem inset>Rename</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>,
      )
      await user.click(screen.getByRole("button", { name: "Open" }))
      expect(await screen.findByRole("menuitemcheckbox", { name: "Panel" })).not.toHaveAttribute("data-inset")
      expect(screen.getByRole("menuitemradio", { name: "Compact" })).not.toHaveAttribute("data-inset")
      expect(screen.getByRole("menuitem", { name: "Rename" })).toHaveAttribute("data-inset")
    })

    it("grows a row with a wrapped label, never a fixed height, and stops scrolling while closing", async () => {
      const user = userEvent.setup()
      render(<Menu />)
      await user.click(screen.getByRole("button", { name: "Options" }))
      const rename = await screen.findByRole("menuitem", { name: "Rename" })
      expect(rename.className).toMatch(/(^|\s)min-h-8(\s|$)/)
      expect(rename.className).not.toMatch(/(^|\s)h-8(\s|$)/)
      const menu = screen.getByRole("menu")
      expect(menu.className).toContain("data-closed:overflow-hidden")
      expect(menu.parentElement!.className).toMatch(/(^|\s)isolate(\s|$)/)
    })
  })

  describe("accessibility checks", () => {
    it("has no axe violations in the docs examples, and they raise no warnings", async () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
      const user = userEvent.setup()
      const { container } = render(
        <>
          <DropdownMenuDemoExample />
          <DropdownMenuCheckboxesExample />
          <DropdownMenuDisabledExample />
          <DropdownMenuLinksExample />
          <DropdownMenuToolbarExample />
        </>,
      )
      await expectNoA11yViolations(container)
      // The examples with labels put them in groups: opening them warns about nothing.
      for (const name of ["View", "Account"]) {
        await user.click(screen.getByRole("button", { name }))
        await screen.findByRole("menu")
        await user.keyboard("{Escape}")
        await closed()
      }
      expect(warn).not.toHaveBeenCalled()
      warn.mockRestore()
    })

    it("has no axe violations while open", async () => {
      const user = userEvent.setup()
      render(<Menu />)
      await user.click(screen.getByRole("button", { name: "Options" }))
      await screen.findByRole("menu")
      await expectNoA11yViolations(document.querySelector("[data-slot=dropdown-menu-content]")!)
    })

    it("has no axe violations with a submenu open, and with checkbox and radio items", async () => {
      const user = userEvent.setup()
      const { unmount } = render(<Menu />)
      await openWith(user, "Options")
      screen.getByRole("menuitem", { name: "Move to" }).focus()
      await press(user, "{ArrowRight}")
      for (const menu of screen.getAllByRole("menu")) await expectNoA11yViolations(menu)
      unmount()
      render(<Mixed />)
      await openWith(user, "View")
      await expectNoA11yViolations(screen.getByRole("menu"))
    })
  })
})
