// Command's behaviour, one test per line of its list. Sources: the WAI-ARIA APG
// combobox pattern (an editable field over a listbox that is always shown), shadcn's
// Command (the parts and props we keep) and Base UI's Autocomplete, the engine. The
// matching, the empty state and the groups that leave are ours, so they are tested
// most. What needs a real browser (scrolling the lit item into view, the dialog's
// place on the screen) is in e2e/command.spec.ts.
import * as React from "react"
import { act, render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import CommandChecked from "@/components/examples/command-checked"
import CommandDemo from "@/components/examples/command-demo"
import CommandDialogExample from "@/components/examples/command-dialog"
import CommandRtl from "@/components/examples/command-rtl"
import { Command, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator, CommandShortcut } from "@/components/ui/command"
import { expectNoA11yViolations } from "./a11y"
import { settle } from "./patterns/input"

function Menu({ onSelect = () => {}, ...props }: Omit<React.ComponentProps<typeof Command>, "children" | "onSelect"> & { onSelect?: (value: string) => void }) {
  return (
    <>
      <Command label="Commands" {...props}>
        <CommandInput placeholder="Type a command…" />
        <CommandList>
          <CommandEmpty>No command found.</CommandEmpty>
          <CommandGroup heading="Suggestions">
            <CommandItem onSelect={onSelect}>Calendar</CommandItem>
            <CommandItem onSelect={onSelect} disabled>
              Calculator
            </CommandItem>
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Settings">
            <CommandItem onSelect={onSelect} value="Profile">
              Profile <CommandShortcut>⌘P</CommandShortcut>
            </CommandItem>
            <CommandItem onSelect={onSelect} keywords={["preferences"]}>
              Settings
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
      <button type="button">After</button>
    </>
  )
}

const field = () => screen.getByRole("combobox", { name: "Commands" }) as HTMLInputElement
const list = () => screen.getByRole("listbox", { name: "Commands" })
const settled = () => act(settle)
const items = () => screen.queryAllByRole("option").map((option) => option.textContent)
const lit = () => document.querySelector("[data-slot=command-item][data-highlighted]")
const slot = (name: string) => document.querySelector<HTMLElement>(`[data-slot=${name}]`)!
const type = async (user: ReturnType<typeof userEvent.setup>, text: string) => {
  await user.click(field())
  await user.keyboard(text)
  await act(settle)
}

describe("Command", () => {
  describe("matching", () => {
    it("types into the field and filters the list by what is typed", async () => {
      const user = userEvent.setup()
      render(<Menu />)
      expect(items()).toEqual(["Calendar", "Calculator", "Profile ⌘P", "Settings"])
      await type(user, "cal")
      expect(field()).toHaveValue("cal")
      expect(items()).toEqual(["Calendar", "Calculator"])
      await user.keyboard("e")
      await act(settle)
      expect(items()).toEqual(["Calendar"])
    })

    it("matches every word typed, in any order and any case", async () => {
      const user = userEvent.setup()
      render(
        <Command label="Commands">
          <CommandInput />
          <CommandList>
            <CommandItem>Open the dark theme</CommandItem>
            <CommandItem>Open the light theme</CommandItem>
          </CommandList>
        </Command>,
      )
      await type(user, "THEME dark")
      expect(items()).toEqual(["Open the dark theme"])
    })

    it("matches an item's keywords and its value, not only its words", async () => {
      const user = userEvent.setup()
      render(<Menu />)
      await type(user, "pref")
      expect(items()).toEqual(["Settings"])
      await user.clear(field())
      await type(user, "⌘")
      expect(items()).toEqual([])
    })

    it("shows CommandEmpty only while nothing matches", async () => {
      const user = userEvent.setup()
      render(<Menu />)
      await settled()
      // The status waits empty, so its words are news to a screen reader when they come.
      expect(slot("command-empty")).toBeEmptyDOMElement()
      expect(slot("command-empty")).toHaveClass("empty:hidden")
      expect(slot("command-empty")).toHaveAttribute("role", "status")
      // Beside the list box, not in it: a list box may hold only options and groups.
      expect(slot("command-list")).toContainElement(slot("command-empty"))
      expect(list()).not.toContainElement(slot("command-empty"))
      await type(user, "zzz")
      expect(items()).toEqual([])
      expect(slot("command-empty")).toHaveTextContent("No command found.")
      await user.clear(field())
      await settled()
      expect(slot("command-empty")).toBeEmptyDOMElement()
    })

    it("drops a group with no match, heading and all, and the separators while searching", async () => {
      const user = userEvent.setup()
      const { container } = render(<Menu />)
      expect(container.querySelector("[data-slot=command]")).not.toHaveAttribute("data-searching")
      await type(user, "sett")
      const groups = [...container.querySelectorAll<HTMLElement>("[data-slot=command-group]")]
      expect(groups[0]).not.toBeVisible()
      expect(groups[1]).toBeVisible()
      expect(within(groups[1]).getByRole("option", { name: "Settings" })).toBeInTheDocument()
      expect(container.querySelector("[data-slot=command]")).toHaveAttribute("data-searching")
      expect(slot("command-separator")).toHaveClass("in-data-searching:hidden")
      await user.clear(field())
      await settled()
      expect(groups[0]).toBeVisible()
    })

    it("keeps the items in the order they were written, however well each matches", { tags: ["@enhancement"] }, async () => {
      const user = userEvent.setup()
      render(
        <Command label="Commands">
          <CommandInput />
          <CommandList>
            <CommandItem>Open settings file</CommandItem>
            <CommandItem>Settings</CommandItem>
            <CommandItem>Reset settings</CommandItem>
          </CommandList>
        </Command>,
      )
      await type(user, "settings")
      expect(items()).toEqual(["Open settings file", "Settings", "Reset settings"])
      await waitFor(() => expect(lit()).toHaveTextContent("Open settings file"))
    })

    it("matches an item by its own words when it holds an icon and a shortcut", async () => {
      const user = userEvent.setup()
      render(
        <Command label="Commands">
          <CommandInput />
          <CommandList>
            <CommandItem>
              <svg aria-hidden="true" />
              Billing
              <CommandShortcut>⌘B</CommandShortcut>
            </CommandItem>
            <CommandItem>Profile</CommandItem>
          </CommandList>
        </Command>,
      )
      await type(user, "bill")
      expect(items()).toEqual(["Billing⌘B"])
    })

    it("shows every item with shouldFilter={false}", async () => {
      const user = userEvent.setup()
      render(<Menu shouldFilter={false} />)
      await type(user, "zzz")
      expect(items()).toHaveLength(4)
    })

    it("takes a filter of your own that answers true, false or a score", async () => {
      const user = userEvent.setup()
      render(<Menu filter={(value, search) => (value.toLowerCase().startsWith(search.toLowerCase()) ? 1 : 0)} />)
      await type(user, "al")
      expect(items()).toEqual([])
      await user.clear(field())
      await type(user, "cal")
      expect(items()).toEqual(["Calendar", "Calculator"])
    })

    it("follows search when your code holds the text", async () => {
      const user = userEvent.setup()
      const onSearchChange = vi.fn()
      function Held() {
        const [search, setSearch] = React.useState("prof")
        return (
          <Menu
            search={search}
            onSearchChange={(next) => {
              onSearchChange(next)
              setSearch(next)
            }}
          />
        )
      }
      render(<Held />)
      expect(field()).toHaveValue("prof")
      expect(items()).toEqual(["Profile ⌘P"])
      await type(user, "i")
      expect(onSearchChange).toHaveBeenLastCalledWith("profi")
    })
  })

  describe("keyboard", () => {
    it("takes one Tab stop: the field", async () => {
      const user = userEvent.setup()
      render(<Menu />)
      await user.tab()
      expect(field()).toHaveFocus()
      await user.tab()
      expect(screen.getByRole("button", { name: "After" })).toHaveFocus()
    })

    it("keeps the first match lit as you type, so Enter runs it", async () => {
      const user = userEvent.setup()
      const onSelect = vi.fn()
      render(<Menu onSelect={onSelect} />)
      await type(user, "sett")
      await waitFor(() => expect(lit()).toHaveTextContent("Settings"))
      await user.keyboard("{Enter}")
      expect(onSelect).toHaveBeenCalledWith("Settings")
    })

    it("moves the lit item down and up with the arrow keys, focus staying in the field", async () => {
      const user = userEvent.setup()
      render(<Menu />)
      await user.click(field())
      await act(settle)
      await waitFor(() => expect(lit()).toHaveTextContent("Calendar"))
      await user.keyboard("{ArrowDown}{ArrowDown}")
      expect(lit()).toHaveTextContent("Profile")
      await user.keyboard("{ArrowUp}")
      expect(lit()).toHaveTextContent("Calculator")
      expect(field()).toHaveFocus()
    })

    it("wraps from the first item to the last with Up Arrow", async () => {
      const user = userEvent.setup()
      render(<Menu />)
      await user.click(field())
      await act(settle)
      await waitFor(() => expect(lit()).toHaveTextContent("Calendar"))
      await user.keyboard("{ArrowUp}")
      await waitFor(() => expect(lit()).toHaveTextContent("Settings"))
    })

    it("keeps DOM focus in the field and points at the lit item with aria-activedescendant", async () => {
      const user = userEvent.setup()
      render(<Menu />)
      await user.click(field())
      await user.keyboard("{ArrowDown}")
      await waitFor(() => expect(lit()).not.toBeNull())
      expect(field()).toHaveFocus()
      expect(field()).toHaveAttribute("aria-activedescendant", lit()!.id)
    })

    it("runs the lit item with Enter and keeps the text typed", async () => {
      const user = userEvent.setup()
      const onSelect = vi.fn()
      render(<Menu onSelect={onSelect} />)
      await type(user, "pro")
      await waitFor(() => expect(lit()).toHaveTextContent("Profile"))
      await user.keyboard("{Enter}")
      expect(onSelect).toHaveBeenCalledTimes(1)
      expect(onSelect).toHaveBeenCalledWith("Profile")
      expect(field()).toHaveValue("pro")
      expect(items()).toEqual(["Profile ⌘P"])
    })

    it("points the field at no item while nothing matches, and at the first again when one does", async () => {
      const user = userEvent.setup()
      render(<Menu />)
      await type(user, "zzz")
      expect(field()).not.toHaveAttribute("aria-activedescendant")
      expect(list()).not.toHaveAttribute("aria-activedescendant")
      await user.clear(field())
      await type(user, "cal")
      await waitFor(() => expect(lit()).toHaveTextContent("Calendar"))
      await waitFor(() => expect(field()).toHaveAttribute("aria-activedescendant", lit()!.id))
    })

    it("runs an item on a click, with its value", async () => {
      const user = userEvent.setup()
      const onSelect = vi.fn()
      render(<Menu onSelect={onSelect} />)
      await user.click(screen.getByRole("option", { name: "Calendar" }))
      expect(onSelect).toHaveBeenCalledWith("Calendar")
      expect(field()).toHaveValue("")
    })

    it("runs nothing when the item's own onClick prevents it", { tags: ["@enhancement"] }, async () => {
      const user = userEvent.setup()
      const onSelect = vi.fn()
      render(
        <Command label="Commands">
          <CommandInput />
          <CommandList>
            <CommandItem onSelect={onSelect} onClick={(event) => event.preventDefault()}>
              Calendar
            </CommandItem>
          </CommandList>
        </Command>,
      )
      await user.click(screen.getByRole("option", { name: "Calendar" }))
      expect(onSelect).not.toHaveBeenCalled()
    })

    it("says CommandEmpty's text as a status, outside the list box", { tags: ["@enhancement"] }, async () => {
      const user = userEvent.setup()
      render(<Menu />)
      await type(user, "zzz")
      const empty = screen.getByRole("status")
      expect(empty).toHaveTextContent("No command found.")
      expect(list()).not.toContainElement(empty)
    })

    it("lights a disabled item with the arrow keys and never runs it", { tags: ["@enhancement"] }, async () => {
      const user = userEvent.setup()
      const onSelect = vi.fn()
      render(<Menu onSelect={onSelect} />)
      await type(user, "calcu")
      await waitFor(() => expect(lit()).toHaveTextContent("Calculator"))
      expect(lit()).toHaveAttribute("aria-disabled", "true")
      await user.keyboard("{Enter}")
      await user.click(screen.getByRole("option", { name: "Calculator" }))
      expect(onSelect).not.toHaveBeenCalled()
    })

    it("moves the caret with Left and Right Arrow, the list staying open", async () => {
      const user = userEvent.setup()
      render(<Menu />)
      await type(user, "ca")
      await user.keyboard("{ArrowLeft}")
      expect(field().selectionStart).toBe(1)
      await user.keyboard("{ArrowRight}")
      expect(field().selectionStart).toBe(2)
      expect(items()).toHaveLength(2)
    })

    it("moves the caret to the start and the end with Home and End, the list staying open", async () => {
      const user = userEvent.setup()
      render(<Menu />)
      await type(user, "ca")
      await user.keyboard("{Home}")
      expect(field().selectionStart).toBe(0)
      await user.keyboard("{End}")
      expect(field().selectionStart).toBe(2)
    })

    it("keeps typing in the field while an item is lit, filtering again", async () => {
      const user = userEvent.setup()
      render(<Menu />)
      await type(user, "ca")
      await user.keyboard("{ArrowDown}l")
      await act(settle)
      expect(field()).toHaveValue("cal")
      expect(items()).toEqual(["Calendar", "Calculator"])
    })

    it("deletes with Backspace and Delete while an item is lit, filtering again", async () => {
      const user = userEvent.setup()
      render(<Menu />)
      await type(user, "cale")
      await user.keyboard("{ArrowDown}{Backspace}")
      await act(settle)
      expect(field()).toHaveValue("cal")
      expect(items()).toEqual(["Calendar", "Calculator"])
      await user.keyboard("{Home}{Delete}")
      await act(settle)
      expect(field()).toHaveValue("al")
    })
  })

  describe("structure", () => {
    it("is a combobox field over a listbox of options in groups", () => {
      render(<Menu />)
      expect(field().tagName).toBe("INPUT")
      expect(field()).toHaveAttribute("type", "search")
      expect(within(list()).getAllByRole("option")).toHaveLength(4)
      expect(within(list()).getByRole("group", { name: "Suggestions" })).toBeInTheDocument()
      expect(within(list()).getByRole("group", { name: "Settings" })).toBeInTheDocument()
    })

    it("points the field at its list with aria-controls and says the list is open", () => {
      render(<Menu />)
      expect(field()).toHaveAttribute("aria-expanded", "true")
      expect(field()).toHaveAttribute("aria-controls", list().id)
    })

    it("says the list autocompletes from what is typed", () => {
      render(<Menu />)
      expect(field()).toHaveAttribute("aria-autocomplete", "list")
    })

    it("names the field and the list from label", () => {
      render(
        <Command label="Time zone">
          <CommandInput />
          <CommandList>
            <CommandItem>London</CommandItem>
          </CommandList>
        </Command>,
      )
      expect(screen.getByRole("combobox", { name: "Time zone" })).toBeInTheDocument()
      expect(screen.getByRole("listbox", { name: "Time zone" })).toBeInTheDocument()
    })

    it("keeps shadcn's data-slots", () => {
      render(<Menu />)
      for (const name of ["command", "command-input-wrapper", "command-input", "command-list", "command-group", "command-separator", "command-item", "command-shortcut"]) {
        expect(slot(name), name).toBeInTheDocument()
      }
    })

    it("draws a check on an item with data-checked, and none beside a shortcut", () => {
      render(
        <Command label="Zone">
          <CommandInput />
          <CommandList>
            <CommandItem data-checked="true">London</CommandItem>
            <CommandItem>Paris</CommandItem>
          </CommandList>
        </Command>,
      )
      const check = screen.getByRole("option", { name: "London" }).querySelector("[data-slot=command-item-indicator]")!
      expect(check).toHaveAttribute("aria-hidden", "true")
      expect(check).toHaveClass("hidden", "group-data-[checked=true]/command-item:block", "group-has-data-[slot=command-shortcut]/command-item:hidden")
    })
  })

  describe("look", () => {
    it("draws the frame on the popover fill, the field 40 tall over a line, and 32px rows", () => {
      render(<Menu />)
      expect(slot("command")).toHaveClass("flex", "flex-col", "overflow-hidden", "rounded-lg", "bg-popover", "text-popover-foreground")
      expect(slot("command-input-wrapper")).toHaveClass("h-10", "border-b", "border-border", "px-3")
      expect(slot("command-input")).toHaveClass("text-body", "md:text-body-sm", "bg-transparent", "outline-none")
      expect(slot("command-list")).toHaveClass("max-h-72", "overflow-y-auto", "p-1")
      expect(slot("command-listbox")).toHaveAttribute("role", "listbox")
      expect(slot("command-item")).toHaveClass("min-h-8", "rounded-sm", "px-2", "data-highlighted:bg-accent", "dark:data-highlighted:bg-muted", "forced-colors:data-highlighted:bg-[Highlight]")
      expect(slot("command-shortcut")).toHaveClass("ms-auto")
      expect(slot("command-shortcut").querySelector("[data-slot=kbd]")).toHaveTextContent("⌘P")
    })

    it("shows the field's focus as an outline on the whole box", () => {
      render(<Menu />)
      expect(slot("command")).toHaveClass(
        "outline-none",
        "outline-ring",
        "has-[[data-slot=command-input]:focus-visible]:outline-2",
        "has-[[data-slot=command-input]:focus-visible]:outline-solid",
        "has-[[data-slot=command-input]:focus-visible]:-outline-offset-1",
      )
    })

    it("keeps the scrolling box out of the Tab order: the arrow keys in the field scroll it", () => {
      render(<Menu />)
      expect(slot("command-list")).toHaveAttribute("tabindex", "-1")
    })

    it("merges a className on every part", () => {
      render(
        <Command label="Commands" className="max-w-sm">
          <CommandInput className="font-medium" />
          <CommandList className="max-h-40">
            <CommandEmpty className="py-2">None</CommandEmpty>
            <CommandGroup heading="Group" className="pt-2">
              <CommandItem className="rounded-lg">
                Item <CommandShortcut className="tracking-normal">F2</CommandShortcut>
              </CommandItem>
            </CommandGroup>
            <CommandSeparator className="my-2" />
          </CommandList>
        </Command>,
      )
      expect(slot("command")).toHaveClass("max-w-sm", "w-full", "bg-popover")
      expect(slot("command-input")).toHaveClass("font-medium")
      expect(slot("command-list")).toHaveClass("max-h-40")
      expect(slot("command-list")).not.toHaveClass("max-h-72")
      expect(slot("command-empty")).toHaveClass("py-2")
      expect(slot("command-group")).toHaveClass("pt-2", "flex")
      expect(slot("command-item")).toHaveClass("rounded-lg")
      expect(slot("command-shortcut")).toHaveClass("tracking-normal")
      expect(slot("command-separator")).toHaveClass("my-2")
    })
  })

  describe("CommandDialog", () => {
    function Palette({ onSelect = () => {} }: { onSelect?: (value: string) => void }) {
      const [open, setOpen] = React.useState(false)
      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>
            Open
          </button>
          <CommandDialog open={open} onOpenChange={setOpen}>
            <Command label="Commands">
              <CommandInput />
              <CommandList>
                <CommandItem
                  onSelect={(value) => {
                    onSelect(value)
                    setOpen(false)
                  }}
                >
                  Dashboard
                </CommandItem>
              </CommandList>
            </Command>
          </CommandDialog>
        </>
      )
    }

    it("opens a named dialog with focus in the field and no ×", async () => {
      const user = userEvent.setup()
      render(<Palette />)
      await user.click(screen.getByRole("button", { name: "Open" }))
      const dialog = await screen.findByRole("dialog", { name: "Command palette" })
      expect(dialog).toHaveAccessibleDescription("Search for a command to run.")
      await waitFor(() => expect(field()).toHaveFocus())
      expect(within(dialog).queryByRole("button", { name: "Close" })).toBeNull()
      expect(dialog).toHaveClass("top-[20%]", "translate-y-0", "p-0", "overflow-hidden")
    })

    it("draws no outline on the box in a dialog, where the dialog holds the focus", async () => {
      const user = userEvent.setup()
      render(<Palette />)
      await user.click(screen.getByRole("button", { name: "Open" }))
      await screen.findByRole("dialog", { name: "Command palette" })
      expect(slot("command").className).not.toContain("outline")
    })

    it("runs an item, closes, and returns focus to what opened it", async () => {
      const user = userEvent.setup()
      const onSelect = vi.fn()
      render(<Palette onSelect={onSelect} />)
      const opener = screen.getByRole("button", { name: "Open" })
      await user.click(opener)
      await screen.findByRole("dialog")
      await waitFor(() => expect(field()).toHaveFocus())
      await waitFor(() => expect(lit()).toHaveTextContent("Dashboard"))
      await user.keyboard("{Enter}")
      await act(settle)
      expect(onSelect).toHaveBeenCalledWith("Dashboard")
      await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
      expect(opener).toHaveFocus()
    })

    it("closes the dialog on Escape and returns focus to what opened it", async () => {
      const user = userEvent.setup()
      render(<Palette />)
      const opener = screen.getByRole("button", { name: "Open" })
      await user.click(opener)
      await screen.findByRole("dialog")
      await waitFor(() => expect(field()).toHaveFocus())
      await user.keyboard("{Escape}")
      await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
      expect(opener).toHaveFocus()
    })

    it("takes its own title and description, and a × when asked", async () => {
      render(
        <CommandDialog defaultOpen title="Go to" description="Jump to a page." showCloseButton>
          <Command label="Pages">
            <CommandInput />
          </Command>
        </CommandDialog>,
      )
      const dialog = await screen.findByRole("dialog", { name: "Go to" })
      expect(dialog).toHaveAccessibleDescription("Jump to a page.")
      expect(within(dialog).getByRole("button", { name: "Close" })).toBeInTheDocument()
    })
  })

  describe("examples", () => {
    it("the demo runs a command and says which", async () => {
      const user = userEvent.setup()
      render(<CommandDemo />)
      await type(user, "bill")
      await waitFor(() => expect(lit()).toHaveTextContent("Billing"))
      await user.keyboard("{Enter}")
      expect(document.querySelector("p[role=status]")).toHaveTextContent("Ran: Billing")
    })

    it("the dialog example opens from its button and from Ctrl+J", async () => {
      const user = userEvent.setup()
      render(<CommandDialogExample />)
      await user.keyboard("{Control>}j{/Control}")
      expect(await screen.findByRole("dialog", { name: "Command palette" })).toBeInTheDocument()
      await user.keyboard("{Escape}")
      await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
      await user.click(screen.getByRole("button", { name: /Open the command palette/ }))
      expect(await screen.findByRole("dialog")).toBeInTheDocument()
    })

    it("the checked example marks the current choice and moves the mark on a pick", async () => {
      const user = userEvent.setup()
      render(<CommandChecked />)
      expect(screen.getByRole("option", { name: "London (GMT)" })).toHaveAttribute("data-checked", "true")
      expect(screen.getByRole("option", { name: "London (GMT)" })).toHaveAttribute("aria-selected", "true")
      await user.click(screen.getByRole("option", { name: "Tokyo (JST)" }))
      expect(screen.getByRole("option", { name: "Tokyo (JST)" })).toHaveAttribute("data-checked", "true")
      expect(screen.getByRole("option", { name: "London (GMT)" })).toHaveAttribute("data-checked", "false")
    })

    it("the right-to-left example is Arabic in an RTL frame", () => {
      render(<CommandRtl />)
      expect(slot("command")).toHaveAttribute("dir", "rtl")
      expect(slot("command")).toHaveAttribute("lang", "ar")
      expect(screen.getByRole("combobox", { name: "الأوامر" })).toBeInTheDocument()
    })
  })

  describe("accessibility checks", () => {
    it("has no axe violations in any example", async () => {
      for (const Example of [CommandDemo, CommandDialogExample, CommandChecked, CommandRtl]) {
        const { container, unmount } = render(<Example />)
        await act(settle)
        await expectNoA11yViolations(container)
        unmount()
      }
    })

    it("has no axe violations while searching, with nothing found, and in the dialog", async () => {
      const user = userEvent.setup()
      const { container, unmount } = render(<Menu />)
      await type(user, "ca")
      await expectNoA11yViolations(container)
      await user.keyboard("zzz")
      await act(settle)
      await expectNoA11yViolations(container)
      unmount()
      render(<CommandDialogExample />)
      await user.click(screen.getByRole("button", { name: /Open the command palette/ }))
      await expectNoA11yViolations(await screen.findByRole("dialog"))
    })
  })
})
