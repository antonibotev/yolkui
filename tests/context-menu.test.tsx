import * as React from "react"
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { DirectionProvider } from "@base-ui/react/direction-provider"
import { describe, expect, it, vi } from "vitest"

import { Button } from "@/components/ui/button"
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuLinkItem,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "@/components/ui/context-menu"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import ContextMenuDemoExample from "@/components/examples/context-menu-demo"
import ContextMenuListExample from "@/components/examples/context-menu-list"
import { expectNoA11yViolations } from "./a11y"
import { settle } from "./patterns/input"

type User = ReturnType<typeof userEvent.setup>

function Menu({ onRename, onDelete, onInbox }: { onRename?: () => void; onDelete?: () => void; onInbox?: () => void }) {
  return (
    <>
      <button type="button">Before</button>
      <ContextMenu>
        <ContextMenuTrigger tabIndex={0}>Area</ContextMenuTrigger>
        <ContextMenuContent aria-label="File">
          <ContextMenuGroup>
            <ContextMenuLabel>File</ContextMenuLabel>
            <ContextMenuItem onClick={onRename}>
              Rename
              <ContextMenuShortcut>⇧⌘R</ContextMenuShortcut>
            </ContextMenuItem>
            <ContextMenuItem>Duplicate</ContextMenuItem>
            <ContextMenuItem disabled>Archive</ContextMenuItem>
          </ContextMenuGroup>
          <ContextMenuSub>
            <ContextMenuSubTrigger>Move to</ContextMenuSubTrigger>
            <ContextMenuSubContent>
              <ContextMenuItem onClick={onInbox}>Inbox</ContextMenuItem>
              <ContextMenuItem>Spam</ContextMenuItem>
            </ContextMenuSubContent>
          </ContextMenuSub>
          <ContextMenuSeparator />
          <ContextMenuItem variant="destructive" onClick={onDelete}>
            Delete
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
      <button type="button">After</button>
    </>
  )
}

function Mixed() {
  return (
    <ContextMenu>
      <ContextMenuTrigger tabIndex={0}>View</ContextMenuTrigger>
      <ContextMenuContent aria-label="View">
        <ContextMenuCheckboxItem defaultChecked>Status bar</ContextMenuCheckboxItem>
        <ContextMenuCheckboxItem>Panel</ContextMenuCheckboxItem>
        <ContextMenuSeparator />
        <ContextMenuRadioGroup defaultValue="compact">
          <ContextMenuLabel>Density</ContextMenuLabel>
          <ContextMenuRadioItem value="compact">Compact</ContextMenuRadioItem>
          <ContextMenuRadioItem value="comfortable">Comfortable</ContextMenuRadioItem>
        </ContextMenuRadioGroup>
        <ContextMenuSeparator />
        <ContextMenuItem>Reset</ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  )
}

const focused = () => document.activeElement?.textContent ?? ""
const menus = () => screen.queryAllByRole("menu")

async function press(user: User, ...keys: string[]) {
  for (const key of keys) {
    await user.keyboard(key)
    await act(settle)
  }
}

/**
 * Shift+F10 or the Menu key: the browser fires contextmenu on the focused element, with
 * button 0 and no pointer pressed (user-event has no such key).
 */
async function openByKeyboard(name: string) {
  const area = screen.getByText(name)
  area.focus()
  fireEvent.contextMenu(area)
  await screen.findByRole("menu")
  await act(settle)
}

/** A right click: pointerdown with button 2, then contextmenu. */
async function openByRightClick(user: User, name: string) {
  await user.pointer({ keys: "[MouseRight]", target: screen.getByText(name) })
  await screen.findByRole("menu")
  await act(settle)
}

async function closed() {
  await waitFor(() => expect(menus()).toEqual([]))
}

describe("Context Menu", () => {
  describe("opening and closing", () => {
    it("opens at a right click on the area, which stays unstyled", async () => {
      render(<Menu />)
      const area = screen.getByText("Area")
      expect(area).toHaveAttribute("data-slot", "context-menu-trigger")
      // Nothing on the trigger but the touch-only select-none.
      expect(area.className).toBe("[@media(pointer:coarse)]:select-none")
      fireEvent.contextMenu(area, { clientX: 100, clientY: 80, button: 2 })
      const menu = await screen.findByRole("menu")
      expect(menu).toHaveAttribute("data-slot", "context-menu-content")
      // Base UI marks the trigger while its menu is open, for an app that wants it lit.
      expect(area).toHaveAttribute("data-popup-open")
    })

    it("opens from the keyboard (Shift+F10, the Menu key) with focus on the first item", async () => {
      render(<Menu />)
      await openByKeyboard("Area")
      await waitFor(() => expect(focused()).toMatch(/^Rename/))
      expect(screen.getByRole("menuitem", { name: "Rename" })).toHaveAttribute("data-highlighted")
    })

    it("opens at a right click with focus on the menu itself, no item lit until the pointer or a key moves", async () => {
      const user = userEvent.setup()
      render(<Menu />)
      await openByRightClick(user, "Area")
      await act(settle)
      expect(screen.getByRole("menu")).toHaveFocus()
      expect(document.querySelector("[data-highlighted]")).toBeNull()
      await press(user, "{ArrowDown}")
      expect(focused()).toMatch(/^Rename/)
    })

    it("opens from the keyboard on the first item even after an earlier click on the area", async () => {
      const user = userEvent.setup()
      render(<Menu />)
      await user.click(screen.getByText("Area"))
      await openByKeyboard("Area")
      await waitFor(() => expect(focused()).toMatch(/^Rename/))
    })

    it("opens on a 500ms long press and not when the finger moves", async () => {
      vi.useFakeTimers()
      try {
        render(<Menu />)
        const area = screen.getByText("Area")
        // A finger that moves past 10px is a scroll, not a press.
        fireEvent.touchStart(area, { touches: [{ clientX: 50, clientY: 50 }] })
        fireEvent.touchMove(area, { touches: [{ clientX: 50, clientY: 70 }] })
        await act(() => vi.advanceTimersByTimeAsync(600))
        expect(screen.queryByRole("menu")).not.toBeInTheDocument()
        fireEvent.touchEnd(area)
        // Held still: opens after half a second.
        fireEvent.touchStart(area, { touches: [{ clientX: 50, clientY: 50 }] })
        await act(() => vi.advanceTimersByTimeAsync(400))
        expect(screen.queryByRole("menu")).not.toBeInTheDocument()
        await act(() => vi.advanceTimersByTimeAsync(200))
        expect(screen.getByRole("menu")).toBeInTheDocument()
      } finally {
        vi.useRealTimers()
      }
    })

    it("runs an item's action and closes", async () => {
      const user = userEvent.setup()
      const onRename = vi.fn()
      render(<Menu onRename={onRename} />)
      await openByRightClick(user, "Area")
      await user.click(screen.getByRole("menuitem", { name: "Rename" }))
      expect(onRename).toHaveBeenCalledOnce()
      await closed()
    })

    it("runs the focused item with Enter, closes, and returns focus to the area", async () => {
      const user = userEvent.setup()
      const onDelete = vi.fn()
      render(<Menu onDelete={onDelete} />)
      await openByKeyboard("Area")
      await press(user, "{End}", "{Enter}")
      expect(onDelete).toHaveBeenCalledOnce()
      await closed()
      expect(screen.getByText("Area")).toHaveFocus()
    })

    it("runs the focused item with Space and closes", async () => {
      const user = userEvent.setup()
      const onRename = vi.fn()
      render(<Menu onRename={onRename} />)
      await openByKeyboard("Area")
      await press(user, " ")
      expect(onRename).toHaveBeenCalledOnce()
      await closed()
    })

    it("closes on Escape and returns focus to the area", async () => {
      const user = userEvent.setup()
      render(<Menu />)
      await openByKeyboard("Area")
      await press(user, "{ArrowDown}", "{Escape}")
      await closed()
      expect(screen.getByText("Area")).toHaveFocus()
    })

    it("closes on Tab, focus going back to the area", async () => {
      const user = userEvent.setup()
      render(<Menu />)
      await openByKeyboard("Area")
      await press(user, "{ArrowDown}", "{Tab}")
      await closed()
      expect(screen.getByText("Area")).toHaveFocus()
    })

    it("closes on Shift+Tab, focus going back to the area", async () => {
      const user = userEvent.setup()
      render(<Menu />)
      await openByKeyboard("Area")
      await user.tab({ shift: true })
      await act(settle)
      await closed()
      expect(screen.getByText("Area")).toHaveFocus()
    })

    it("closes on a click outside", async () => {
      const user = userEvent.setup()
      render(<Menu />)
      await openByRightClick(user, "Area")
      await user.click(document.body)
      await closed()
    })

    it("follows open when controlled and reports each change with onOpenChange, saying why", async () => {
      const user = userEvent.setup()
      const reasons: string[] = []
      function Controlled() {
        const [open, setOpen] = React.useState(false)
        return (
          <ContextMenu
            open={open}
            onOpenChange={(next, details) => {
              reasons.push(`${next} ${details.reason}`)
              setOpen(next)
            }}
          >
            <ContextMenuTrigger>Area</ContextMenuTrigger>
            <ContextMenuContent aria-label="File">
              <ContextMenuItem>Rename</ContextMenuItem>
            </ContextMenuContent>
          </ContextMenu>
        )
      }
      render(<Controlled />)
      await openByRightClick(user, "Area")
      await press(user, "{Escape}")
      await closed()
      expect(reasons).toEqual(["true trigger-press", "false escape-key"])
    })

    it("keeps a given actionsRef working while it closes on Tab", async () => {
      const user = userEvent.setup()
      const actionsRef = React.createRef<{ close: () => void; unmount: () => void }>() as React.RefObject<never>
      render(
        <ContextMenu actionsRef={actionsRef}>
          <ContextMenuTrigger tabIndex={0}>Area</ContextMenuTrigger>
          <ContextMenuContent aria-label="File">
            <ContextMenuItem>Rename</ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>,
      )
      await openByKeyboard("Area")
      await press(user, "{Tab}")
      await closed()
      await openByKeyboard("Area")
      act(() => (actionsRef.current as unknown as { close: () => void }).close())
      await closed()
    })
  })

  describe("keyboard in the menu", () => {
    it("moves focus down and up with the arrow keys, wrapping at either end", async () => {
      const user = userEvent.setup()
      render(<Menu />)
      await openByKeyboard("Area")
      await press(user, "{ArrowDown}")
      expect(focused()).toBe("Duplicate")
      await press(user, "{ArrowUp}", "{ArrowUp}")
      expect(focused()).toBe("Delete")
      await press(user, "{ArrowDown}")
      expect(focused()).toMatch(/^Rename/)
    })

    it("moves focus to the first and last item with Home and End", async () => {
      const user = userEvent.setup()
      render(<Menu />)
      await openByKeyboard("Area")
      await press(user, "{End}")
      expect(focused()).toBe("Delete")
      await press(user, "{Home}")
      expect(focused()).toMatch(/^Rename/)
    })

    it("jumps to the next item starting with a typed letter", async () => {
      const user = userEvent.setup()
      render(<Menu />)
      await openByKeyboard("Area")
      await press(user, "d")
      expect(focused()).toBe("Duplicate")
      await act(() => new Promise((resolve) => setTimeout(resolve, 800)))
      await press(user, "d")
      expect(focused()).toBe("Delete")
    })

    it("does nothing on Right Arrow on an item with no submenu", async () => {
      const user = userEvent.setup()
      render(<Menu />)
      await openByKeyboard("Area")
      await press(user, "{ArrowRight}")
      expect(focused()).toMatch(/^Rename/)
      expect(menus()).toHaveLength(1)
    })

    it("keeps its items out of the page's Tab order: one roving tabindex, the rest -1", async () => {
      const user = userEvent.setup()
      render(<Menu />)
      await openByKeyboard("Area")
      await press(user, "{ArrowDown}")
      expect(screen.getAllByRole("menuitem").map((item) => item.getAttribute("tabindex"))).toEqual(["-1", "0", "-1", "-1", "-1"])
      expect(screen.getByRole("menu")).toHaveAttribute("tabindex", "-1")
    })

    it("never focuses a separator: the arrows pass over it", async () => {
      const user = userEvent.setup()
      render(<Menu />)
      await openByKeyboard("Area")
      expect(screen.getByRole("separator")).not.toHaveAttribute("tabindex")
      await press(user, "{End}", "{ArrowUp}")
      expect(focused()).toBe("Move to")
    })
  })

  describe("submenus", () => {
    it("closes on ArrowLeft in the top menu, focus back on the area, as a submenu closes", { tags: ["@enhancement"] }, async () => {
      const user = userEvent.setup()
      render(<Menu />)
      await openByKeyboard("Area")
      await press(user, "{ArrowLeft}")
      await closed()
      expect(screen.getByText("Area")).toHaveFocus()
    })

    it("opens a submenu with ArrowRight on its first item, and closes it with ArrowLeft", async () => {
      const user = userEvent.setup()
      render(<Menu />)
      await openByKeyboard("Area")
      const moveTo = screen.getByRole("menuitem", { name: "Move to" })
      moveTo.focus()
      await press(user, "{ArrowRight}")
      expect(focused()).toBe("Inbox")
      expect(moveTo).toHaveAttribute("data-popup-open")
      expect(document.querySelector("[data-slot=context-menu-sub-content]")).toBeInTheDocument()
      await press(user, "{ArrowLeft}")
      await waitFor(() => expect(menus()).toHaveLength(1))
      expect(moveTo).toHaveFocus()
    })

    it("opens a submenu with Enter and with Space on its first item", async () => {
      const user = userEvent.setup()
      render(<Menu />)
      await openByKeyboard("Area")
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
      await openByKeyboard("Area")
      screen.getByRole("menuitem", { name: "Move to" }).focus()
      await press(user, "{ArrowRight}", "{Enter}")
      expect(onInbox).toHaveBeenCalledOnce()
      await closed()
    })

    it("closes only the submenu on Escape, focus back on its row", async () => {
      const user = userEvent.setup()
      render(<Menu />)
      await openByKeyboard("Area")
      screen.getByRole("menuitem", { name: "Move to" }).focus()
      await press(user, "{ArrowRight}", "{Escape}")
      await waitFor(() => expect(menus()).toHaveLength(1))
      expect(focused()).toBe("Move to")
    })

    it("closes every menu on Tab from a submenu", async () => {
      const user = userEvent.setup()
      render(<Menu />)
      await openByKeyboard("Area")
      screen.getByRole("menuitem", { name: "Move to" }).focus()
      await press(user, "{ArrowRight}", "{Tab}")
      await closed()
      expect(screen.getByText("Area")).toHaveFocus()
    })

    it("says its row opens a menu and whether it is open", async () => {
      const user = userEvent.setup()
      render(<Menu />)
      await openByKeyboard("Area")
      const moveTo = screen.getByRole("menuitem", { name: "Move to" })
      expect(moveTo).toHaveAttribute("aria-haspopup", "menu")
      expect(moveTo).toHaveAttribute("aria-expanded", "false")
      moveTo.focus()
      await press(user, "{ArrowRight}")
      expect(moveTo).toHaveAttribute("aria-expanded", "true")
      expect(screen.getAllByRole("menu")[1]).toHaveAttribute("aria-labelledby", moveTo.id)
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
      await openByKeyboard("Area")
      screen.getByRole("menuitem", { name: "Move to" }).focus()
      await press(user, "{ArrowLeft}")
      expect(focused()).toBe("Inbox")
      await press(user, "{ArrowRight}")
      await waitFor(() => expect(menus()).toHaveLength(1))
      expect(focused()).toBe("Move to")
    })
  })

  describe("checkbox and radio items", () => {
    it("toggles the focused checkbox item with Space and stays open", async () => {
      const user = userEvent.setup()
      render(<Mixed />)
      await openByKeyboard("View")
      const status = screen.getByRole("menuitemcheckbox", { name: "Status bar" })
      await waitFor(() => expect(status).toHaveFocus())
      await press(user, " ")
      expect(status).toHaveAttribute("aria-checked", "false")
      expect(menus()).toHaveLength(1)
    })

    it("toggles the focused checkbox item with Enter and stays open, as a click does", { tags: ["@enhancement"] }, async () => {
      const user = userEvent.setup()
      render(<Mixed />)
      await openByKeyboard("View")
      await press(user, "{ArrowDown}", "{Enter}")
      expect(screen.getByRole("menuitemcheckbox", { name: "Panel" })).toHaveAttribute("aria-checked", "true")
      expect(menus()).toHaveLength(1)
    })

    it("checks the focused radio item with Space, unchecks the others, and stays open", async () => {
      const user = userEvent.setup()
      render(<Mixed />)
      await openByKeyboard("View")
      const comfortable = screen.getByRole("menuitemradio", { name: "Comfortable" })
      comfortable.focus()
      await press(user, " ")
      expect(comfortable).toHaveAttribute("aria-checked", "true")
      expect(screen.getByRole("menuitemradio", { name: "Compact" })).toHaveAttribute("aria-checked", "false")
      expect(menus()).toHaveLength(1)
    })

    it("holds radio items in a group named by its label", async () => {
      render(<Mixed />)
      await openByKeyboard("View")
      expect(screen.getByRole("group", { name: "Density" })).toContainElement(screen.getByRole("menuitemradio", { name: "Compact" }))
    })
  })

  describe("disabled", () => {
    it("keeps a disabled item focusable but inert", async () => {
      const user = userEvent.setup()
      const onClick = vi.fn()
      render(
        <ContextMenu>
          <ContextMenuTrigger tabIndex={0}>Area</ContextMenuTrigger>
          <ContextMenuContent aria-label="File">
            <ContextMenuItem disabled onClick={onClick}>
              Archive
            </ContextMenuItem>
            <ContextMenuItem>Rename</ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>,
      )
      await openByKeyboard("Area")
      const archive = screen.getByRole("menuitem", { name: "Archive" })
      expect(archive).toHaveAttribute("aria-disabled", "true")
      expect(archive).toHaveAttribute("data-disabled")
      await waitFor(() => expect(archive).toHaveFocus())
      await press(user, "{Enter}", " ")
      await user.click(archive)
      expect(onClick).not.toHaveBeenCalled()
      expect(menus()).toHaveLength(1)
    })

    it("reaches a disabled item with the arrow keys", async () => {
      const user = userEvent.setup()
      render(<Menu />)
      await openByKeyboard("Area")
      await press(user, "{ArrowDown}", "{ArrowDown}")
      expect(focused()).toBe("Archive")
    })

    it("opens nothing when disabled, by a right click, a long press or the keyboard", async () => {
      vi.useFakeTimers()
      try {
        render(
          <ContextMenu disabled>
            <ContextMenuTrigger tabIndex={0}>Area</ContextMenuTrigger>
            <ContextMenuContent aria-label="File">
              <ContextMenuItem>Rename</ContextMenuItem>
            </ContextMenuContent>
          </ContextMenu>,
        )
        const area = screen.getByText("Area")
        fireEvent.contextMenu(area, { button: 2 })
        area.focus()
        fireEvent.contextMenu(area)
        fireEvent.touchStart(area, { touches: [{ clientX: 50, clientY: 50 }] })
        await act(() => vi.advanceTimersByTimeAsync(600))
        expect(screen.queryByRole("menu")).not.toBeInTheDocument()
      } finally {
        vi.useRealTimers()
      }
    })

    it("never opens a disabled submenu", async () => {
      const user = userEvent.setup()
      render(
        <ContextMenu>
          <ContextMenuTrigger tabIndex={0}>Area</ContextMenuTrigger>
          <ContextMenuContent aria-label="File">
            <ContextMenuSub disabled>
              <ContextMenuSubTrigger>Move to</ContextMenuSubTrigger>
              <ContextMenuSubContent>
                <ContextMenuItem>Inbox</ContextMenuItem>
              </ContextMenuSubContent>
            </ContextMenuSub>
          </ContextMenuContent>
        </ContextMenu>,
      )
      await openByKeyboard("Area")
      await waitFor(() => expect(focused()).toBe("Move to"))
      await press(user, "{ArrowRight}", "{Enter}")
      expect(menus()).toHaveLength(1)
    })
  })

  describe("structure", () => {
    it("opens a vertical menu named by its aria-label", async () => {
      const user = userEvent.setup()
      render(<Menu />)
      await openByRightClick(user, "Area")
      expect(screen.getByRole("menu", { name: "File" })).not.toHaveAttribute("aria-orientation", "horizontal")
    })

    it("holds menuitem, menuitemcheckbox and menuitemradio items inside the menu, aria-checked when checked", async () => {
      render(<Mixed />)
      await openByKeyboard("View")
      const menu = screen.getByRole("menu")
      for (const role of ["menuitem", "menuitemcheckbox", "menuitemradio"] as const) {
        for (const item of screen.getAllByRole(role)) expect(menu).toContainElement(item)
      }
      expect(screen.getByRole("menuitemcheckbox", { name: "Status bar" })).toHaveAttribute("aria-checked", "true")
      expect(screen.getByRole("menuitemcheckbox", { name: "Panel" })).toHaveAttribute("aria-checked", "false")
      expect(screen.getByRole("menuitemradio", { name: "Compact" })).toHaveAttribute("aria-checked", "true")
    })

    it("divides groups with a horizontal separator", async () => {
      render(<Mixed />)
      await openByKeyboard("View")
      const separators = screen.getAllByRole("separator")
      expect(separators).toHaveLength(2)
      for (const separator of separators) expect(separator).toHaveAttribute("aria-orientation", "horizontal")
    })

    it("names a group by its label and hides a stray label outside one", async () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
      render(
        <ContextMenu>
          <ContextMenuTrigger tabIndex={0}>Area</ContextMenuTrigger>
          <ContextMenuContent aria-label="File">
            <ContextMenuLabel>Loose</ContextMenuLabel>
            <ContextMenuGroup>
              <ContextMenuLabel>Show</ContextMenuLabel>
              <ContextMenuCheckboxItem>Panel</ContextMenuCheckboxItem>
            </ContextMenuGroup>
          </ContextMenuContent>
        </ContextMenu>,
      )
      await openByKeyboard("Area")
      expect(screen.getByRole("group", { name: "Show" })).toBeInTheDocument()
      expect(screen.getByText("Loose")).toHaveAttribute("aria-hidden", "true")
      warn.mockRestore()
    })

    it("keeps a trigger's className given as a function of the state", async () => {
      render(
        <ContextMenu>
          <ContextMenuTrigger className={(state) => (state.open ? "is-open" : "is-closed")}>Area</ContextMenuTrigger>
          <ContextMenuContent aria-label="File">
            <ContextMenuItem>Rename</ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>,
      )
      const area = screen.getByText("Area")
      expect(area).toHaveClass("is-closed", "[@media(pointer:coarse)]:select-none")
      fireEvent.contextMenu(area, { button: 2 })
      await screen.findByRole("menu")
      expect(area).toHaveClass("is-open")
    })

    it("keeps a rendered element's own data-slot, and calls the consumer's own pointer and contextmenu handlers", async () => {
      const onPointerDown = vi.fn()
      const onContextMenu = vi.fn()
      render(
        <ContextMenu>
          <ContextMenuTrigger render={<Button variant="outline" />} onPointerDown={onPointerDown} onContextMenu={onContextMenu}>
            Area
          </ContextMenuTrigger>
          <ContextMenuContent aria-label="File">
            <ContextMenuItem>Rename</ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>,
      )
      const area = screen.getByRole("button", { name: "Area" })
      expect(area).toHaveAttribute("data-slot", "button")
      fireEvent.pointerDown(area, { button: 2 })
      fireEvent.contextMenu(area, { button: 2 })
      expect(onPointerDown).toHaveBeenCalledOnce()
      expect(onContextMenu).toHaveBeenCalledOnce()
      expect(await screen.findByRole("menu")).toBeInTheDocument()
    })

    it("renders a link item as a real link that closes the menu", { tags: ["@enhancement"] }, async () => {
      const user = userEvent.setup()
      render(
        <ContextMenu>
          <ContextMenuTrigger tabIndex={0}>Area</ContextMenuTrigger>
          <ContextMenuContent aria-label="File">
            <ContextMenuLinkItem href="/docs/cli">Open the CLI guide</ContextMenuLinkItem>
          </ContextMenuContent>
        </ContextMenu>,
      )
      await openByKeyboard("Area")
      const link = screen.getByRole("menuitem", { name: "Open the CLI guide" })
      expect(link.tagName).toBe("A")
      expect(link).toHaveAttribute("data-slot", "context-menu-link-item")
      link.addEventListener("click", (event) => event.preventDefault())
      await user.click(link)
      await closed()
    })
  })

  describe("our parts", () => {
    // As in Dropdown Menu: on a server-rendered page no child is the ContextMenuShortcut
    // function itself, so the keys are read from the row once it is drawn.
    it("names the keys of a shortcut another component draws, as on a server-rendered page", { tags: ["@enhancement"] }, async () => {
      function Keys({ keys }: { keys: string }) {
        return <ContextMenuShortcut>{keys}</ContextMenuShortcut>
      }
      render(
        <ContextMenu>
          <ContextMenuTrigger>Area</ContextMenuTrigger>
          <ContextMenuContent aria-label="File actions">
            <ContextMenuItem>
              Save <Keys keys="⌘S" />
            </ContextMenuItem>
            <ContextMenuItem>Plain</ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>,
      )
      await openByKeyboard("Area")
      expect(screen.getByRole("menuitem", { name: "Save" })).toHaveAttribute("aria-keyshortcuts", "Meta+S")
      expect(screen.getByRole("menuitem", { name: "Plain" })).not.toHaveAttribute("aria-keyshortcuts")
    })

    it("names the keys of a shortcut in aria-keyshortcuts and hides its text", { tags: ["@enhancement"] }, async () => {
      render(<Menu />)
      await openByKeyboard("Area")
      const item = screen.getByRole("menuitem", { name: "Rename" })
      expect(item).toHaveAttribute("aria-keyshortcuts", "Shift+Meta+R")
      expect(item.querySelector("[data-slot=context-menu-shortcut]")).toHaveAttribute("aria-hidden", "true")
    })

    it("warns in development, once, when nothing names the menu", { tags: ["@enhancement"] }, async () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
      const user = userEvent.setup()
      render(
        <ContextMenu>
          <ContextMenuTrigger tabIndex={0}>Area</ContextMenuTrigger>
          <ContextMenuContent>
            <ContextMenuItem>Rename</ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>,
      )
      await openByKeyboard("Area")
      expect(warn).toHaveBeenCalledTimes(1)
      expect(warn.mock.calls[0][0]).toMatch(/ContextMenuContent: the menu has no name/)
      await press(user, "{Escape}")
      await closed()
      await openByKeyboard("Area")
      expect(warn).toHaveBeenCalledTimes(1)
      warn.mockRestore()
    })

    // The popup and rows are copied from Dropdown Menu so the file installs alone; this
    // keeps the two from drifting apart.
    it("draws the popup, rows and separator exactly as Dropdown Menu does", async () => {
      const user = userEvent.setup()
      render(
        <>
          <ContextMenu>
            <ContextMenuTrigger>Area</ContextMenuTrigger>
            <ContextMenuContent aria-label="Area">
              <ContextMenuItem>Context item</ContextMenuItem>
              <ContextMenuSeparator />
              <ContextMenuCheckboxItem>Context check</ContextMenuCheckboxItem>
            </ContextMenuContent>
          </ContextMenu>
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="outline" />}>Options</DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem>Dropdown item</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuCheckboxItem>Dropdown check</DropdownMenuCheckboxItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </>,
      )
      fireEvent.contextMenu(screen.getByText("Area"), { button: 2 })
      const contextItem = await screen.findByRole("menuitem", { name: "Context item" })
      const contextClasses = {
        popup: document.querySelector("[data-slot=context-menu-content]")!.className,
        item: contextItem.className,
        separator: document.querySelector("[data-slot=context-menu-separator]")!.className,
        check: screen.getByRole("menuitemcheckbox", { name: "Context check" }).className,
      }
      await user.keyboard("{Escape}")
      await closed()

      await user.click(screen.getByRole("button", { name: "Options" }))
      const dropdownItem = await screen.findByRole("menuitem", { name: "Dropdown item" })
      const dropdownPopup = document.querySelector("[data-slot=dropdown-menu-content]")!
      expect(contextClasses.item).toBe(dropdownItem.className)
      expect(contextClasses.separator).toBe(document.querySelector("[data-slot=dropdown-menu-separator]")!.className)
      expect(contextClasses.check).toBe(screen.getByRole("menuitemcheckbox", { name: "Dropdown check" }).className)
      // The dropdown's popup also grows to its trigger's width (that class replaces
      // min-w-40); a context menu has no trigger to match.
      expect(contextClasses.popup.replace(" min-w-40", "")).toBe(
        dropdownPopup.className.replace(" min-w-[max(--spacing(40),var(--anchor-width))]", ""),
      )
    })
  })

  describe("accessibility checks", () => {
    it("has no axe violations in the docs examples, closed and open, and they raise no warnings", async () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
      const error = vi.spyOn(console, "error").mockImplementation(() => {})
      const user = userEvent.setup()
      const { container } = render(
        <>
          <ContextMenuDemoExample />
          <ContextMenuListExample />
        </>,
      )
      await expectNoA11yViolations(container)
      await openByKeyboard("Right-click here, or press and hold")
      expect(screen.getByRole("menu", { name: "Page" })).toBeInTheDocument()
      await expectNoA11yViolations(document.querySelector("[data-slot=context-menu-content]")!)
      await press(user, "{Escape}")
      await closed()
      fireEvent.contextMenu(screen.getByText("Invoice 0142.pdf"), { button: 2 })
      expect(await screen.findByRole("menu", { name: "Invoice 0142.pdf" })).toBeInTheDocument()
      // The same actions behind the row's button.
      await press(user, "{Escape}")
      await closed()
      await user.click(screen.getByRole("button", { name: "Actions for Invoice 0142.pdf" }))
      expect(await screen.findByRole("menuitem", { name: /Duplicate/ })).toBeInTheDocument()
      expect(warn).not.toHaveBeenCalled()
      expect(error).not.toHaveBeenCalled()
      warn.mockRestore()
      error.mockRestore()
    })

    it("has no axe violations with a submenu open, and with checkbox and radio items", async () => {
      const user = userEvent.setup()
      const { unmount } = render(<Menu />)
      await openByKeyboard("Area")
      screen.getByRole("menuitem", { name: "Move to" }).focus()
      await press(user, "{ArrowRight}")
      for (const menu of screen.getAllByRole("menu")) await expectNoA11yViolations(menu)
      unmount()
      render(<Mixed />)
      await openByKeyboard("View")
      await expectNoA11yViolations(screen.getByRole("menu"))
    })
  })
})
