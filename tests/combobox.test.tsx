// Combobox's behaviour, one test per line of its list. Sources: the WAI-ARIA APG
// combobox (editable, list autocomplete; the chips' + opens a dialog popup) and
// listbox patterns, Base UI's Combobox (every part and prop, 1.8), and our own
// design decisions. What needs a real browser (where the list opens, sizes,
// colours, the pointer, forced colors, 320px) is in e2e/combobox.spec.ts.
import * as React from "react"
import { act, render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { DirectionProvider } from "@base-ui/react/direction-provider"
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsTrigger,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxSearch,
  ComboboxValue,
} from "@/components/ui/combobox"
import { Field, FieldLabel } from "@/components/ui/field"
import { ButtonGroup } from "@/components/ui/button-group"
import { Button } from "@/components/ui/button"
import ComboboxDemoExample from "@/components/examples/combobox-demo"
import ComboboxDisabledExample from "@/components/examples/combobox-disabled"
import ComboboxReadOnlyExample from "@/components/examples/combobox-read-only"
import ComboboxGroupsExample from "@/components/examples/combobox-groups"
import ComboboxInvalidExample from "@/components/examples/combobox-invalid"
import ComboboxMultipleExample from "@/components/examples/combobox-multiple"
import ComboboxAutoHighlightExample from "@/components/examples/combobox-auto-highlight"
import ComboboxFieldButtonsExample from "@/components/examples/combobox-field-buttons"
import ComboboxSizesExample from "@/components/examples/combobox-sizes"
import { expectNoA11yViolations } from "./a11y"
import { settle } from "./patterns/input"

const frameworks = [
  { label: "Next.js", value: "next" },
  { label: "Remix", value: "remix" },
  { label: "Astro", value: "astro" },
]
type Framework = (typeof frameworks)[number]

function Single(props: Partial<React.ComponentProps<typeof ComboboxInput>>) {
  return (
    <Combobox items={frameworks} name="framework">
      <ComboboxInput aria-label="Framework" placeholder="Select a framework" {...props} />
      <ComboboxContent>
        <ComboboxEmpty>No framework found.</ComboboxEmpty>
        <ComboboxList>
          {(item: Framework) => (
            <ComboboxItem key={item.value} value={item}>
              {item.label}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}

function Multiple({ dir, disabled }: { dir?: "ltr" | "rtl"; disabled?: boolean }) {
  const content = (
    <Combobox items={frameworks} multiple disabled={disabled} defaultValue={[frameworks[0], frameworks[1]]}>
      <ComboboxChips aria-label="Frameworks">
        <ComboboxValue>
          {(values: Framework[]) => values.map((item) => <ComboboxChip key={item.value}>{item.label}</ComboboxChip>)}
        </ComboboxValue>
        <ComboboxChipsTrigger aria-label="Add framework" />
      </ComboboxChips>
      <ComboboxContent aria-label="Frameworks">
        <ComboboxSearch aria-label="Search frameworks" />
        <ComboboxList>
          {(item: Framework) => (
            <ComboboxItem key={item.value} value={item}>
              {item.label}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
  return dir ? (
    <DirectionProvider direction={dir}>
      <div dir={dir}>{content}</div>
    </DirectionProvider>
  ) : (
    content
  )
}

const examples = [
  ComboboxDemoExample,
  ComboboxMultipleExample,
  ComboboxGroupsExample,
  ComboboxSizesExample,
  ComboboxAutoHighlightExample,
  ComboboxFieldButtonsExample,
  ComboboxInvalidExample,
  ComboboxDisabledExample,
  ComboboxReadOnlyExample,
]

const fruits = ["Apple", "Banana", "Blueberry", "Grapes", "Pineapple"].map((label) => ({ label, value: label.toLowerCase() }))
type Fruit = (typeof fruits)[number]

/** Five fruit in a single combobox between two buttons, sent with a form. */
function Five(props: { defaultValue?: Fruit | null; autoHighlight?: boolean; disabledItem?: string }) {
  const { disabledItem, ...root } = props
  return (
    <form data-testid="form">
      <button type="button">Before</button>
      <Combobox items={fruits} name="fruit" {...root}>
        <ComboboxInput aria-label="Fruit" placeholder="Pick a fruit" />
        <ComboboxContent>
          <ComboboxEmpty>No fruit found.</ComboboxEmpty>
          <ComboboxList>
            {(item: Fruit) => (
              <ComboboxItem key={item.value} value={item} disabled={item.value === disabledItem}>
                {item.label}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
      <button type="button">After</button>
    </form>
  )
}

const field = () => screen.getByRole("combobox", { name: "Fruit" }) as HTMLInputElement
/** The item the field points at: what a screen reader hears as the arrows move. */
const lit = () => {
  const id = field().getAttribute("aria-activedescendant")
  return id ? document.getElementById(id)?.textContent : null
}
const shown = () => screen.queryAllByRole("option").map((option) => option.textContent)
const formValue = () => new FormData(screen.getByTestId("form") as HTMLFormElement).get("fruit")
const isOpen = () => expect(field()).toHaveAttribute("aria-expanded", "true")
const isClosed = () => expect(field()).toHaveAttribute("aria-expanded", "false")

/** Focus the field, then press each key, letting Base UI settle between them. */
async function press(user: ReturnType<typeof userEvent.setup>, ...keys: string[]) {
  if (document.activeElement !== field()) field().focus()
  for (const key of keys) {
    await user.keyboard(key)
    await act(settle)
  }
}

describe("Combobox", () => {
  describe("opening and closing", () => {
    it("opens on Down Arrow with the first item lit, focus staying in the field", async () => {
      const user = userEvent.setup()
      render(<Five />)
      await press(user, "{ArrowDown}")
      isOpen()
      expect(field()).toHaveFocus()
      expect(lit()).toBe("Apple")
    })

    it("opens on Up Arrow with the last item lit", async () => {
      const user = userEvent.setup()
      render(<Five />)
      await press(user, "{ArrowUp}")
      isOpen()
      expect(lit()).toBe("Pineapple")
    })

    it("opens on Alt+Down Arrow", async () => {
      const user = userEvent.setup()
      render(<Five />)
      await press(user, "{Alt>}{ArrowDown}{/Alt}")
      isOpen()
      expect(field()).toHaveFocus()
    })

    it("opens with the chosen item lit and marked selected", async () => {
      const user = userEvent.setup()
      render(<Five defaultValue={fruits[3]} />)
      await press(user, "{ArrowDown}")
      expect(lit()).toBe("Grapes")
      expect(screen.getByRole("option", { name: "Grapes" })).toHaveAttribute("aria-selected", "true")
    })

    it("picks the lit item with Enter: its label fills the field, the caret at the end, and the list closes", async () => {
      const user = userEvent.setup()
      render(<Five />)
      await press(user, "b", "{ArrowDown}", "{Enter}")
      isClosed()
      expect(field()).toHaveValue("Banana")
      expect(field().selectionStart).toBe(6)
      expect(formValue()).toBe("banana")
    })

    it("closes on Escape, the field back to the chosen value; a second Escape clears it", async () => {
      const user = userEvent.setup()
      render(<Five defaultValue={fruits[1]} />)
      await press(user, "{ArrowDown}", "{Home}", "{Delete}")
      expect(field()).toHaveValue("anana")
      await press(user, "{Escape}")
      isClosed()
      expect(field()).toHaveFocus()
      expect(field()).toHaveValue("Banana")
      expect(formValue()).toBe("banana")
      await press(user, "{Escape}")
      expect(field()).toHaveValue("")
      expect(formValue()).toBe("")
    })

    it("closes on Tab without picking, focus moving on", { tags: ["@enhancement"] }, async () => {
      const user = userEvent.setup()
      render(<Five />)
      await press(user, "{ArrowDown}", "{ArrowDown}", "{Tab}")
      isClosed()
      expect(screen.getByRole("button", { name: "After" })).toHaveFocus()
      expect(formValue()).toBe("")
    })

    it("filters as you type and picks with Enter; the × then sits before the chevron", async () => {
      const user = userEvent.setup()
      render(<Single />)
      const input = screen.getByRole("combobox", { name: "Framework" })
      await user.type(input, "rem")
      const list = await screen.findByRole("listbox")
      const options = within(list).getAllByRole("option")
      expect(options.map((option) => option.textContent)).toEqual(["Remix"])
      await user.keyboard("{ArrowDown}{Enter}")
      expect(input).toHaveValue("Remix")
      const clear = await waitFor(() => {
        const button = input.closest("[data-slot=input-group]")!.querySelector("[data-slot=combobox-clear]")
        expect(button).toBeInTheDocument()
        return button as HTMLElement
      })
      expect(clear).toHaveAttribute("aria-label", "Clear")
      // × first, chevron after it, both in the end addon.
      const addon = clear.parentElement!
      expect(addon).toHaveAttribute("data-align", "inline-end")
      expect([...addon.children].map((child) => child.getAttribute("data-slot"))).toEqual(["combobox-clear", "combobox-trigger"])
      await user.click(clear)
      expect(input).toHaveValue("")
    })


    it("shows ComboboxEmpty when nothing matches", async () => {
      const user = userEvent.setup()
      render(<Single />)
      await user.type(screen.getByRole("combobox", { name: "Framework" }), "zzz")
      expect(await screen.findByText("No framework found.")).toBeInTheDocument()
    })

  })

  describe("keyboard in the field and the list", () => {
    it("types into the field and filters the list by what is typed", async () => {
      const user = userEvent.setup()
      render(<Five />)
      await press(user, "b")
      isOpen()
      expect(field()).toHaveValue("b")
      expect(shown()).toEqual(["Banana", "Blueberry"])
      await press(user, "l")
      expect(shown()).toEqual(["Blueberry"])
    })

    it("moves the lit item down and up with the arrow keys, back to the field past either end", async () => {
      const user = userEvent.setup()
      render(<Five />)
      await press(user, "{ArrowDown}", "{ArrowDown}")
      expect(lit()).toBe("Banana")
      await press(user, "{ArrowUp}")
      expect(lit()).toBe("Apple")
      await press(user, "{ArrowUp}")
      expect(lit()).toBeNull()
      expect(field()).toHaveFocus()
      isOpen()
      await press(user, "{ArrowUp}")
      expect(lit()).toBe("Pineapple")
      await press(user, "{ArrowDown}")
      expect(lit()).toBeNull()
    })

    it("moves the caret with Left and Right Arrow, the list staying open", async () => {
      const user = userEvent.setup()
      render(<Five />)
      await press(user, "gr", "{ArrowDown}", "{ArrowLeft}")
      expect(field().selectionStart).toBe(1)
      isOpen()
      await press(user, "{ArrowRight}")
      expect(field().selectionStart).toBe(2)
      await press(user, "{ArrowRight}")
      expect(field().selectionStart).toBe(2)
    })

    it("moves the caret to the start and the end with Home and End, the list staying open", async () => {
      const user = userEvent.setup()
      render(<Five defaultValue={fruits[1]} />)
      await press(user, "{ArrowDown}", "{Home}")
      expect(field().selectionStart).toBe(0)
      isOpen()
      await press(user, "{End}")
      expect(field().selectionStart).toBe(6)
    })

    it("keeps typing in the field while an item is lit, filtering again", async () => {
      const user = userEvent.setup()
      render(<Five />)
      await press(user, "{ArrowDown}", "{ArrowDown}", "p")
      expect(field()).toHaveFocus()
      expect(field()).toHaveValue("p")
      expect(shown()).toEqual(["Apple", "Grapes", "Pineapple"])
    })

    it("deletes with Backspace and Delete while an item is lit, filtering again", async () => {
      const user = userEvent.setup()
      render(<Five />)
      await press(user, "gr", "{ArrowDown}", "{Backspace}")
      expect(field()).toHaveValue("g")
      expect(lit()).toBeNull()
      await press(user, "{Home}", "{ArrowDown}", "{Delete}")
      expect(field()).toHaveValue("")
      isOpen()
    })

    it("lights the first match as you type with autoHighlight, so Enter picks it", async () => {
      const user = userEvent.setup()
      render(<Five autoHighlight />)
      await press(user, "b")
      expect(lit()).toBe("Banana")
      await press(user, "{ArrowDown}")
      expect(lit()).toBe("Blueberry")
      await press(user, "{Enter}")
      expect(field()).toHaveValue("Blueberry")
    })

    it("lights nothing as you type without autoHighlight, so Enter keeps the text", async () => {
      const user = userEvent.setup()
      render(<Five />)
      await press(user, "b")
      expect(lit()).toBeNull()
      await press(user, "{Enter}")
      expect(formValue()).toBe("")
    })

    it("keeps the chosen item until Enter: lighting another changes nothing", async () => {
      const user = userEvent.setup()
      render(<Five defaultValue={fruits[0]} />)
      await press(user, "{ArrowDown}", "{ArrowDown}")
      expect(lit()).toBe("Banana")
      expect(screen.getByRole("option", { name: "Banana" })).toHaveAttribute("aria-selected", "false")
      expect(screen.getByRole("option", { name: "Apple" })).toHaveAttribute("aria-selected", "true")
      expect(formValue()).toBe("apple")
    })

    it("lights a disabled item with the arrow keys and never picks it", async () => {
      const user = userEvent.setup()
      render(<Five disabledItem="banana" />)
      await press(user, "{ArrowDown}", "{ArrowDown}")
      const banana = screen.getByRole("option", { name: "Banana" })
      expect(banana).toHaveAttribute("aria-disabled", "true")
      await press(user, "{Enter}")
      expect(formValue()).toBe("")
    })
  })

  describe("several values: chips and the + button", () => {
    it("draws a chip per value: 24 high, rounded-sm, the × behind a line, named for its value", () => {
      render(<Multiple />)
      const chips = document.querySelectorAll("[data-slot=combobox-chip]")
      expect(chips).toHaveLength(2)
      // 6 around the chips and 6 between them.
      expect(chips[0].parentElement).toHaveClass("p-1.5", "gap-1.25")
      const chip = chips[0] as HTMLElement
      expect(chip).toHaveClass("h-6", "rounded-sm", "bg-secondary", "text-caption")
      // The ring sits over the content, so the ×'s hover fill never covers it.
      expect(chip).toHaveClass("after:inset-ring", "after:inset-ring-secondary-foreground/7")
      expect(chip).not.toHaveClass("inset-ring")
      expect(chip).toHaveAttribute("aria-description", "Press Backspace or Delete to remove")
      const remove = within(chip).getByRole("button", { name: "Remove Next.js" })
      expect(remove).toHaveClass("border-s", "w-[calc(--spacing(6)+1px)]") // 24×24 after its 1px divider
      // The × is 12 and the + 14, each with the stroke for a 1.5px line at its size.
      const x = remove.querySelector("svg")!
      const plus = screen.getByRole("combobox", { name: "Add framework" }).querySelector("svg")!
      expect(x.getAttribute("stroke-width")).toBe("3")
      expect(plus.getAttribute("stroke-width")).toBe("2.571")
      expect(x).toHaveClass("size-3")
      expect(plus).toHaveClass("size-3.5")
    })


    it("removes a value with its ×", async () => {
      const user = userEvent.setup()
      render(<Multiple />)
      await user.click(screen.getByRole("button", { name: "Remove Next.js" }))
      expect(screen.queryByRole("button", { name: "Remove Next.js" })).not.toBeInTheDocument()
      expect(document.querySelectorAll("[data-slot=combobox-chip]")).toHaveLength(1)
    })


    it("opens the list from the + button, the search field at its top, and stays open while picking", async () => {
      const user = userEvent.setup()
      render(<Multiple />)
      const add = screen.getByRole("combobox", { name: "Add framework" })
      expect(add).toHaveClass("border-dashed", "h-6", "min-w-6", "rounded-sm")
      await user.click(add)
      const search = await screen.findByRole("combobox", { name: "Search frameworks" })
      await waitFor(() => expect(search).toHaveFocus())
      expect(search.closest("[data-slot=combobox-search]")).toBeInTheDocument()
      await user.keyboard("ast")
      const option = await screen.findByRole("option", { name: "Astro" })
      await user.click(option)
      expect(document.querySelectorAll("[data-slot=combobox-chip]")).toHaveLength(3)
      expect(screen.getByRole("listbox")).toBeInTheDocument()
      // A chosen item is marked by its check alone; its weight never changes.
      const chosen = screen.getByRole("option", { name: "Next.js" })
      expect(chosen).toHaveAttribute("data-selected")
      expect(chosen.className).not.toContain("font-medium")
    })


    it("opens a dialog named by ComboboxContent from the + button, focus in its search field", async () => {
      const user = userEvent.setup()
      render(<ComboboxMultipleExample />)
      const plus = screen.getByRole("combobox", { name: /Frameworks/ })
      expect(plus).toHaveAttribute("aria-haspopup", "dialog")
      plus.focus()
      await user.keyboard("{Enter}")
      await act(settle)
      const dialog = screen.getByRole("dialog", { name: "Frameworks" })
      expect(plus).toHaveAttribute("aria-expanded", "true")
      expect(within(dialog).getByRole("combobox")).toHaveFocus()
      expect(within(dialog).getByRole("listbox")).toHaveAttribute("aria-multiselectable", "true")
    })

    it("toggles the lit item with Enter or Space in the dialog and stays open; Space after a letter types into the search", async () => {
      const user = userEvent.setup()
      render(<ComboboxMultipleExample />)
      screen.getByRole("combobox", { name: /Frameworks/ }).focus()
      await user.keyboard("{Enter}")
      await act(settle)
      const chips = () => [...document.querySelectorAll("[data-slot=combobox-chip]")].map((chip) => chip.textContent)
      expect(chips()).toEqual(["Next.js", "Astro"])
      await user.keyboard("{ArrowDown}")
      await act(settle)
      await user.keyboard("{Enter}")
      await act(settle)
      expect(chips()).toEqual(["Next.js", "Astro", "Remix"])
      expect(screen.getByRole("dialog")).toBeInTheDocument()
      // In an empty search Space toggles the lit item, as Enter does.
      await user.keyboard(" ")
      await act(settle)
      expect(within(screen.getByRole("dialog")).getByRole("combobox")).toHaveValue("")
      expect(chips()).toEqual(["Next.js", "Astro"])
      expect(screen.getByRole("dialog")).toBeInTheDocument()
      // After a letter it is a character of the search.
      await user.keyboard("re ")
      await act(settle)
      expect(within(screen.getByRole("dialog")).getByRole("combobox")).toHaveValue("re ")
      expect(chips()).toEqual(["Next.js", "Astro"])
    })

    it("lights the first item as the dialog opens", async () => {
      const user = userEvent.setup()
      render(<Multiple />)
      screen.getByRole("combobox", { name: "Add framework" }).focus()
      await user.keyboard("{Enter}")
      await act(settle)
      expect(document.querySelector("[role=option][data-highlighted]")).toHaveTextContent("Next.js")
    })

    it("returns focus to the + button when Escape closes the list", async () => {
      const user = userEvent.setup()
      render(<Multiple />)
      const add = screen.getByRole("combobox", { name: "Add framework" })
      await user.click(add)
      await waitFor(() => expect(screen.getByRole("combobox", { name: "Search frameworks" })).toHaveFocus())
      await user.keyboard("{Escape}")
      await waitFor(() => expect(add).toHaveFocus())
    })


    it("closes the dialog on Tab and returns focus to the + button", async () => {
      const user = userEvent.setup()
      render(<ComboboxMultipleExample />)
      const plus = screen.getByRole("combobox", { name: /Frameworks/ })
      plus.focus()
      await user.keyboard("{Enter}")
      await act(settle)
      await user.keyboard("{Tab}")
      await act(settle)
      expect(screen.queryByRole("dialog")).toBeNull()
      expect(plus).toHaveFocus()
    })

    it("moves between the + button and the chips with the arrow keys, and Backspace removes a chip", async () => {
      const user = userEvent.setup()
      render(<Multiple />)
      const add = screen.getByRole("combobox", { name: "Add framework" })
      add.focus()
      await user.keyboard("{ArrowLeft}")
      const chips = () => [...document.querySelectorAll<HTMLElement>("[data-slot=combobox-chip]")]
      expect(chips()[1]).toHaveFocus()
      await user.keyboard("{ArrowLeft}")
      expect(chips()[0]).toHaveFocus()
      await user.keyboard("{ArrowRight}{ArrowRight}")
      expect(add).toHaveFocus()
      await user.keyboard("{ArrowLeft}{Backspace}")
      expect(chips()).toHaveLength(1)
      expect(chips()[0]).toHaveTextContent("Next.js")
    })


    it("mirrors the chip arrows in a right-to-left layout", async () => {
      const user = userEvent.setup()
      render(<Multiple dir="rtl" />)
      const add = screen.getByRole("combobox", { name: "Add framework" })
      add.focus()
      await user.keyboard("{ArrowRight}")
      const chips = [...document.querySelectorAll<HTMLElement>("[data-slot=combobox-chip]")]
      expect(chips[1]).toHaveFocus()
      await user.keyboard("{ArrowLeft}")
      expect(add).toHaveFocus()
    })


    it("anchors the list to the chips field, not the + button", async () => {
      const user = userEvent.setup()
      render(<Multiple />)
      await user.click(screen.getByRole("combobox", { name: "Add framework" }))
      const popup = await waitFor(() => {
        const node = document.querySelector("[data-slot=combobox-content]")
        expect(node).toBeInTheDocument()
        return node!
      })
      expect(popup).toHaveClass("w-(--anchor-width)")
    })


    it("names the chips toolbar in the example, and tells a screen reader how to reach the chips from the +", async () => {
      const user = userEvent.setup()
      render(<ComboboxMultipleExample />)
      expect(screen.getByRole("toolbar", { name: "Selected frameworks" })).toBeInTheDocument()
      const plus = screen.getByRole("combobox", { name: "Frameworks" })
      // The Field's description and ours, in one aria-describedby list.
      const described = (plus.getAttribute("aria-describedby") ?? "")
        .split(" ")
        .map((id) => document.getElementById(id)?.textContent)
      expect(described).toContain("Pick any you work in.")
      expect(described).toContain("2 selected. Press Left Arrow to reach them.")
      // The count follows the chips.
      await user.click(screen.getByRole("button", { name: "Remove Next.js" }))
      await waitFor(() =>
        expect(document.getElementById(plus.getAttribute("aria-describedby")!.split(" ").pop()!)).toHaveTextContent("1 selected."),
      )
    })


    it("says Right Arrow in a right-to-left layout", () => {
      render(<Multiple dir="rtl" />)
      const plus = screen.getByRole("combobox", { name: "Add framework" })
      const id = plus.getAttribute("aria-describedby")!.split(" ").pop()!
      expect(document.getElementById(id)).toHaveTextContent("2 selected. Press Right Arrow to reach them.")
    })


    it("adds no description to the + while there are no chips", () => {
      render(
        <Combobox items={frameworks} multiple>
          <ComboboxChips aria-label="Frameworks">
            <ComboboxChipsTrigger aria-label="Add framework" />
          </ComboboxChips>
        </Combobox>,
      )
      expect(screen.getByRole("combobox", { name: "Add framework" })).not.toHaveAttribute("aria-describedby")
    })


    it("shows the placeholder inside the + only while nothing is chosen, and keeps the name", async () => {
      const user = userEvent.setup()
      render(
        <Combobox items={frameworks} multiple defaultValue={[]}>
          <ComboboxChips aria-label="Frameworks">
            <ComboboxValue>
              {(values: Framework[]) => values.map((item) => <ComboboxChip key={item.value}>{item.label}</ComboboxChip>)}
            </ComboboxValue>
            <ComboboxChipsTrigger aria-label="Add framework" placeholder="Select" />
          </ComboboxChips>
          <ComboboxContent aria-label="Frameworks">
            <ComboboxSearch aria-label="Search frameworks" />
            <ComboboxList>
              {(item: Framework) => (
                <ComboboxItem key={item.value} value={item}>
                  {item.label}
                </ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>,
      )
      // The hint starts the name while it shows (WCAG 2.5.3), the aria-label after it.
      const plus = screen.getByRole("combobox", { name: "Select Add framework" })
      const hint = plus.querySelector("[data-slot=combobox-chips-placeholder]")!
      expect(hint).toHaveTextContent("Select")
      // Hidden in CSS by a chip before the button, never by state, so the server's HTML is
      // already right (it showed "Select" beside chips until hydration).
      expect(hint).toHaveClass("[[data-slot=combobox-chip]~[data-slot=combobox-chips-trigger]>&]:hidden")
      expect(plus).toHaveClass("[[data-slot=combobox-chip]~&]:px-0")
      expect(plus.previousElementSibling).toBeNull()
      await user.click(plus)
      await user.click(await screen.findByRole("option", { name: "Remix" }))
      await waitFor(() => expect(plus.previousElementSibling).toHaveAttribute("data-slot", "combobox-chip"))
      expect(plus).toHaveAccessibleName("Add framework")
    })


    it("puts the placeholder before the FieldLabel in the + button's name while it shows", () => {
      render(<ComboboxMultipleExample />)
      // The example starts with two chips: the name is the label alone.
      expect(screen.getByRole("combobox", { name: "Frameworks" })).toBeInTheDocument()
      render(
        <Field>
          <FieldLabel>Languages</FieldLabel>
          <Combobox items={frameworks} multiple>
            <ComboboxChips aria-label="Selected languages">
              <ComboboxChipsTrigger placeholder="Select" />
            </ComboboxChips>
          </Combobox>
        </Field>,
      )
      expect(screen.getByRole("combobox", { name: "Select Languages" })).toBeInTheDocument()
    })


    it("keeps the + button's name and description when a render is passed, element or function", () => {
      const field = (label: string, renderProp: React.ComponentProps<typeof ComboboxChipsTrigger>["render"], chips: Framework[]) => (
        <Field>
          <FieldLabel>{label}</FieldLabel>
          <Combobox items={frameworks} multiple defaultValue={chips}>
            <ComboboxChips aria-label={`Selected ${label}`}>
              <ComboboxValue>
                {(values: Framework[]) => values.map((item) => <ComboboxChip key={item.value}>{item.label}</ComboboxChip>)}
              </ComboboxValue>
              <ComboboxChipsTrigger placeholder="Select" render={renderProp} />
            </ComboboxChips>
          </Combobox>
        </Field>
      )
      render(
        <>
          {field("Empty element", <button data-custom="" />, [])}
          {field("Empty function", (props) => <button {...props} data-custom="" />, [])}
          {field("Chosen element", <button data-custom="" />, [frameworks[0]])}
        </>,
      )
      for (const name of ["Select Empty element", "Select Empty function"]) {
        const plus = screen.getByRole("combobox", { name })
        expect(plus).toHaveAttribute("data-custom")
        expect(plus).toHaveAttribute("data-slot", "combobox-chips-trigger")
      }
      const chosen = screen.getByRole("combobox", { name: "Chosen element" })
      expect(chosen).toHaveAttribute("data-custom")
      expect(chosen).toHaveAccessibleDescription(/1 selected\. Press Left Arrow to reach them\./)
    })

  })

  describe("disabled", () => {
    it("disables the field however it is disabled: on the Combobox, or on a Field around it", () => {
      render(
        <>
          <Combobox items={frameworks} defaultValue={frameworks[0]} disabled>
            <ComboboxInput aria-label="On the root" />
          </Combobox>
          <Field disabled>
            <FieldLabel>In a Field</FieldLabel>
            <Combobox items={frameworks} defaultValue={frameworks[0]}>
              <ComboboxInput />
            </Combobox>
          </Field>
        </>,
      )
      for (const name of ["On the root", "In a Field"]) {
        const input = screen.getByRole("combobox", { name })
        // Native disabled, so Tab skips it and the field fades (InputGroup's has-[:disabled]).
        expect(input).toBeDisabled()
        // The × is hidden by Base UI's own data-disabled, whatever disabled it.
        const clear = input.closest("[data-slot=input-group]")!.querySelector("[data-slot=combobox-clear]")
        if (clear) expect(clear).toHaveAttribute("data-disabled")
        if (clear) expect(clear).toHaveClass("data-disabled:hidden")
      }
    })


    it("fades a disabled chips field once: the chips and the + never fade again, nor light on hover", { tags: ["@enhancement"] }, () => {
      render(<Multiple disabled />)
      const field = screen.getByRole("toolbar", { name: "Frameworks" })
      expect(field.className).toContain("has-[[data-slot=combobox-chips-trigger][data-disabled],input:disabled]:opacity-60")
      const chip = field.querySelector("[data-slot=combobox-chip]")!
      expect(chip).toHaveAttribute("aria-disabled", "true")
      expect(chip.className).not.toMatch(/opacity-60/)
      const plus = field.querySelector("[data-slot=combobox-chips-trigger]")!
      expect(plus).toHaveAttribute("data-disabled")
      expect(plus.className).not.toMatch(/opacity-60/)
      expect(plus.className).not.toMatch(/(^|\s)hover:/)
      const remove = field.querySelector("[data-slot=combobox-chip-remove]")!
      expect(remove.className).not.toMatch(/(^|\s)hover:/)
      expect(remove.className).toContain("not-aria-disabled:hover:bg-secondary-hover")
    })

  })

  describe("read-only", { tags: ["@enhancement"] }, () => {
    it("is read-only with readOnly: values stay, nothing invites a change", () => {
      render(
        <>
          <Combobox items={frameworks} multiple defaultValue={[frameworks[0]]} readOnly>
            <ComboboxChips aria-label="Read-only frameworks">
              <ComboboxValue>
                {(values: Framework[]) => values.map((item) => <ComboboxChip key={item.value}>{item.label}</ComboboxChip>)}
              </ComboboxValue>
              <ComboboxChipsTrigger aria-label="Add framework" />
            </ComboboxChips>
          </Combobox>
          <Combobox items={frameworks} defaultValue={frameworks[0]} readOnly>
            <ComboboxInput aria-label="Read-only framework" />
          </Combobox>
        </>,
      )
      const chip = document.querySelector("[data-slot=combobox-chip]")!
      // A chip has no role, so it may not carry aria-readonly: read-only is data-readonly.
      expect(chip).toHaveAttribute("data-readonly")
      expect(chip).not.toHaveAttribute("aria-readonly")
      // No hint to remove what cannot be removed, and its × is hidden.
      expect(chip).not.toHaveAttribute("aria-description")
      expect(chip.querySelector("[data-slot=combobox-chip-remove]")).toHaveClass("[[data-readonly]>&]:hidden")
      // The + stays reachable (it leads to the chips) but never lights or points.
      const plus = screen.getByRole("combobox", { name: "Add framework" })
      expect(plus).toHaveAttribute("data-readonly")
      // The chips field reads as a read-only Input: --muted with the flat ring.
      expect(plus.parentElement!.className).toContain("has-[[data-slot=combobox-chips-trigger][data-readonly]]:bg-muted")
      // Nothing to add: the + is not drawn but stays the field's Tab stop; the field draws its focus.
      expect(plus).toHaveClass("data-readonly:sr-only", "not-data-disabled:not-data-readonly:hover:bg-accent")
      expect(plus.parentElement!.className).toContain(
        "has-[[data-slot=combobox-chips-trigger][data-readonly]:focus-visible]:outline-2",
      )
      // The single field shows the value alone: no × and no chevron, its own end padding.
      const input = screen.getByRole("combobox", { name: "Read-only framework" })
      expect(input).toHaveAttribute("readonly")
      const group = input.closest("[data-slot=input-group]")!
      expect(group.querySelector("[data-slot=combobox-clear]")).toHaveClass("in-data-readonly:hidden")
      expect(group.querySelector("[data-slot=combobox-trigger]")).toHaveClass("data-readonly:hidden")
      expect(group.className).toContain("not-data-readonly:has-[")
    })


    it("never opens the list while read-only, from a click or the keyboard", async () => {
      const user = userEvent.setup()
      const content = (
        <ComboboxContent aria-label="Frameworks">
          <ComboboxList>
            {(item: Framework) => (
              <ComboboxItem key={item.value} value={item}>
                {item.label}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      )
      render(
        <>
          <Combobox items={frameworks} multiple defaultValue={[frameworks[0]]} readOnly>
            <ComboboxChips aria-label="Selected frameworks">
              <ComboboxChipsTrigger aria-label="Add framework" />
            </ComboboxChips>
            {content}
          </Combobox>
          <Combobox items={frameworks} defaultValue={frameworks[0]} readOnly>
            <ComboboxInput aria-label="Framework" />
            {content}
          </Combobox>
        </>,
      )
      const plus = screen.getByRole("combobox", { name: "Add framework" })
      await user.click(plus)
      await user.keyboard("{ArrowDown}{Enter}")
      expect(plus).toHaveAttribute("aria-expanded", "false")
      expect(plus).not.toHaveAttribute("data-popup-open")
      const input = screen.getByRole("combobox", { name: "Framework" })
      await user.click(input)
      await user.keyboard("{ArrowDown}")
      expect(input).toHaveAttribute("aria-expanded", "false")
      expect(screen.queryByRole("listbox")).toBeNull()
      // Still focusable, as a native readonly input: the value can be read and copied.
      expect(input).toHaveFocus()
    })


    it("renders the read-only example: the values, submitted, nothing to change them", () => {
      const { container } = render(
        <form data-testid="form">
          <ComboboxReadOnlyExample />
        </form>,
      )
      expect(screen.getByRole("combobox", { name: "Framework" })).toHaveAttribute("readonly")
      expect(screen.getByRole("combobox", { name: "Frameworks" })).toHaveAttribute("aria-readonly", "true")
      expect(container.querySelectorAll("[data-slot=combobox-chip]")).toHaveLength(2)
      const data = new FormData(screen.getByTestId("form") as HTMLFormElement)
      expect(data.get("framework")).toBeTruthy()
    })

  })

  describe("structure", () => {
    it("is a combobox field on Input's surface, with the chevron and no × while empty", () => {
      render(<Single />)
      const input = screen.getByRole("combobox", { name: "Framework" })
      expect(input.tagName).toBe("INPUT")
      const field = input.closest("[data-slot=input-group]")!
      // InputGroup's own slot, so a ButtonGroup treats it as a field.
      expect(field).toHaveAttribute("data-slot", "input-group")
      expect(field.querySelector("[data-slot=combobox-trigger]")).toBeInTheDocument()
      expect(field.querySelector("[data-slot=combobox-clear]")).not.toBeInTheDocument()
    })


    it("points the field at its open list with aria-controls, says it opens a listbox and whether it is open", async () => {
      const user = userEvent.setup()
      render(<Five />)
      expect(field()).toHaveAttribute("aria-haspopup", "listbox")
      isClosed()
      await press(user, "{ArrowDown}")
      isOpen()
      expect(field().getAttribute("aria-controls")).toBe(screen.getByRole("listbox").id)
      expect(field()).not.toHaveAttribute("aria-owns")
    })

    it("says the list autocompletes from what is typed, never inline", () => {
      render(<Five />)
      expect(field()).toHaveAttribute("aria-autocomplete", "list")
    })

    it("keeps DOM focus in the field and points at the lit item with aria-activedescendant", async () => {
      const user = userEvent.setup()
      render(<Five />)
      await press(user, "{ArrowDown}", "{ArrowDown}")
      expect(field()).toHaveFocus()
      expect(field().getAttribute("aria-activedescendant")).toBe(screen.getByRole("option", { name: "Banana" }).id)
    })

    it("marks the chosen option aria-selected and every other one not, never aria-checked", async () => {
      const user = userEvent.setup()
      render(<Five defaultValue={fruits[2]} />)
      await press(user, "{ArrowDown}")
      const options = screen.getAllByRole("option")
      expect(options.map((o) => o.getAttribute("aria-selected"))).toEqual(["false", "false", "true", "false", "false"])
      for (const o of options) expect(o).not.toHaveAttribute("aria-checked")
      expect(screen.getByRole("listbox")).not.toHaveAttribute("aria-multiselectable", "true")
    })

    it("holds every option in the listbox, directly or in a group named by its ComboboxLabel", async () => {
      const user = userEvent.setup()
      render(<ComboboxGroupsExample />)
      screen.getByRole("combobox", { name: "Time zone" }).focus()
      await user.keyboard("{ArrowDown}")
      await act(settle)
      const listbox = screen.getByRole("listbox")
      const groups = within(listbox).getAllByRole("group")
      expect(groups.length).toBeGreaterThan(1)
      for (const group of groups) {
        expect(group).toHaveAccessibleName()
        expect(within(group).getAllByRole("option").length).toBeGreaterThan(0)
      }
      for (const option of document.querySelectorAll("[role=option]")) expect(listbox.contains(option)).toBe(true)
    })

    it("names the list after its field, by its FieldLabel or aria-label", async () => {
      const user = userEvent.setup()
      for (const [Example, name] of [
        [ComboboxDemoExample, "Framework"],
        [ComboboxGroupsExample, "Time zone"],
      ] as const) {
        const { unmount } = render(<Example />)
        screen.getByRole("combobox", { name }).focus()
        await user.keyboard("{ArrowDown}")
        await act(settle)
        await waitFor(() => expect(screen.getByRole("listbox")).toHaveAccessibleName(name))
        unmount()
      }
    })

    it("names the dialog's search field by its own aria-label inside a Field, and the list after it", async () => {
      const user = userEvent.setup()
      render(<ComboboxMultipleExample />)
      screen.getByRole("combobox", { name: /Frameworks/ }).focus()
      await user.keyboard("{Enter}")
      await act(settle)
      const dialog = screen.getByRole("dialog", { name: "Frameworks" })
      expect(within(dialog).getByRole("combobox")).toHaveAccessibleName("Search frameworks")
      await waitFor(() => expect(within(dialog).getByRole("listbox")).toHaveAccessibleName("Search frameworks"))
    })

    it("is labelled by its FieldLabel, or by aria-label when it stands alone", () => {
      render(
        <>
          <ComboboxDemoExample />
          <ComboboxGroupsExample />
        </>,
      )
      expect(screen.getByRole("combobox", { name: "Framework" })).toHaveAttribute("aria-labelledby")
      expect(screen.getByRole("combobox", { name: "Time zone" })).toHaveAttribute("aria-label", "Time zone")
    })

    it("keeps the × and the chevron out of the Tab order: the field is one stop", async () => {
      const user = userEvent.setup()
      render(
        <>
          <Single />
          <button type="button">After</button>
        </>,
      )
      const input = screen.getByRole("combobox", { name: "Framework" })
      await user.type(input, "rem")
      await user.keyboard("{ArrowDown}{Enter}")
      await waitFor(() => expect(input.closest("[data-slot=input-group]")!.querySelector("[data-slot=combobox-clear]")).toBeInTheDocument())
      for (const slot of ["combobox-clear", "combobox-trigger"]) {
        expect(input.closest("[data-slot=input-group]")!.querySelector(`[data-slot=${slot}]`)).toHaveAttribute("tabindex", "-1")
      }
      await user.tab()
      expect(screen.getByRole("button", { name: "After" })).toHaveFocus()
    })

  })

  describe("our parts", () => {
    it("leaves the × or the chevron out on request", () => {
      render(<Single showClear={false} showTrigger={false} />)
      const field = screen.getByRole("combobox", { name: "Framework" }).closest("[data-slot=input-group]")!
      expect(field.querySelector("[data-slot=input-group-addon]")).not.toBeInTheDocument()
    })


    it("passes its size to the field and the list", async () => {
      const user = userEvent.setup()
      render(<Single size="sm" />)
      const input = screen.getByRole("combobox", { name: "Framework" })
      expect(input.closest("[data-slot=input-group]")).toHaveAttribute("data-size", "sm")
      await user.click(input)
      await user.keyboard("{ArrowDown}")
      const popup = await waitFor(() => {
        const node = document.querySelector("[data-slot=combobox-content]")
        expect(node).toBeInTheDocument()
        return node!
      })
      expect(popup).toHaveAttribute("data-size", "sm")
    })


    it("puts the chevron's glyph where Select's is: 16px, the × 4 apart, none on a disabled field", () => {
      render(
        <>
          <Single />
          <ComboboxDisabledExample />
        </>,
      )
      const field = screen.getByRole("combobox", { name: "Framework" }).closest("[data-slot=input-group]")!
      expect(field.querySelector("[data-slot=combobox-trigger] svg")).toHaveClass("size-4")
      expect(field.className).toContain("has-[[data-slot=combobox-trigger],[data-slot=combobox-clear]]:pe-1.5")
      const owner = screen.getByRole("combobox", { name: "Owner" }).closest("[data-slot=input-group]")!
      expect(owner.querySelector("[data-slot=combobox-clear]")).not.toBeInTheDocument()
    })


    it("joins a ButtonGroup as a field, past the hidden input Base UI renders after it, open or closed", { tags: ["@enhancement"] }, async () => {
      const user = userEvent.setup()
      render(
        <ButtonGroup aria-label="Search">
          <Combobox items={frameworks}>
            <ComboboxInput aria-label="Framework" />
            <ComboboxContent>
              <ComboboxList>
                {(item: Framework) => (
                  <ComboboxItem key={item.value} value={item}>
                    {item.label}
                  </ComboboxItem>
                )}
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
          <Button variant="accent-soft">Go</Button>
        </ButtonGroup>,
      )
      const group = screen.getByRole("group", { name: "Search" })
      const go = screen.getByRole("button", { name: "Go" })
      // The group's own selector for "a soft button after a field", run against the real DOM.
      const cls = group.className.split(" ").find((c) => c.startsWith("[&>") && c.includes("[data-variant$=-soft]") && c.endsWith("]:-ms-px"))!
      const selector = `:scope>${cls.slice(3, cls.length - "]:-ms-px".length)}`
      expect(screen.getByRole("combobox", { name: "Framework" }).closest("[data-slot=input-group]")!.nextElementSibling).toHaveAttribute(
        "aria-hidden",
        "true",
      )
      expect([...group.querySelectorAll(selector)]).toEqual([go])
      await user.click(screen.getByRole("combobox", { name: "Framework" }))
      await screen.findByRole("listbox")
      expect([...group.querySelectorAll(selector)]).toEqual([go])
    })


    it("leaves the × out of the field-buttons example's first field and both buttons out of its second", () => {
      render(<ComboboxFieldButtonsExample />)
      const [label, search] = [screen.getByRole("combobox", { name: "Label" }), screen.getByRole("combobox", { name: "Search tags" })]
      const group = (input: HTMLElement) => input.closest("[data-slot=input-group]")!
      expect(group(label).querySelector("[data-slot=combobox-clear]")).toBeNull()
      expect(group(label).querySelector("[data-slot=combobox-trigger]")).not.toBeNull()
      expect(group(search).querySelector("[data-slot=combobox-clear], [data-slot=combobox-trigger]")).toBeNull()
    })

    it("warns in development when the field, the chips or the + have no name", { tags: ["@enhancement"] }, async () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
      render(
        <Combobox items={frameworks} multiple>
          <ComboboxInput />
          <ComboboxChips>
            <ComboboxChipsTrigger placeholder="Select" />
          </ComboboxChips>
        </Combobox>,
      )
      await waitFor(() => expect(warn).toHaveBeenCalledTimes(3))
      expect(warn.mock.calls.map((call) => call[0])).toEqual([
        expect.stringContaining("the field has no name"),
        expect.stringContaining("the chips have no name"),
        expect.stringContaining("the + button has no name"),
      ])
      warn.mockRestore()
    })


    it("raises no name warning for the docs examples", { tags: ["@enhancement"] }, async () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
      render(
        <>
          <ComboboxDemoExample />
          <ComboboxMultipleExample />
          <ComboboxGroupsExample />
          <ComboboxInvalidExample />
          <ComboboxDisabledExample />
          <ComboboxReadOnlyExample />
        </>,
      )
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
      expect(warn.mock.calls.filter((call) => String(call[0]).startsWith("YolkUI Combobox"))).toEqual([])
      warn.mockRestore()
    })


    it("renders the docs examples", () => {
      render(
        <>
          <ComboboxDemoExample />
          <ComboboxMultipleExample />
          <ComboboxGroupsExample />
          <ComboboxInvalidExample />
          <ComboboxDisabledExample />
        </>,
      )
      expect(screen.getByRole("combobox", { name: "Framework" })).toBeInTheDocument()
      expect(screen.getByRole("combobox", { name: "Time zone" })).toBeInTheDocument()
      expect(screen.getByRole("combobox", { name: "Country" })).toHaveAttribute("aria-invalid", "true")
      expect(screen.getByRole("combobox", { name: "Owner" })).toBeDisabled()
      // In a Field the + button is the field's control, named by its FieldLabel.
      expect(screen.getByRole("combobox", { name: "Frameworks" })).toHaveAttribute("data-slot", "combobox-chips-trigger")
    })

  })

  describe("accessibility checks", () => {
    it("has no axe violations in any example", async () => {
      for (const Example of examples) {
        const { container, unmount } = render(<Example />)
        await expectNoA11yViolations(container)
        unmount()
      }
    })

    it("has no axe violations, closed and open", async () => {
      const user = userEvent.setup()
      const { container } = render(
        <>
          <ComboboxDemoExample />
          <ComboboxMultipleExample />
          <ComboboxReadOnlyExample />
        </>,
      )
      await expectNoA11yViolations(container)
      // The first "Frameworks" is the editable one; the read-only example has the same label.
      await user.click(screen.getAllByRole("combobox", { name: "Frameworks" })[0])
      await screen.findByRole("listbox")
      await expectNoA11yViolations(container)
      await expectNoA11yViolations(document.querySelector("[data-slot=combobox-content]")!)
    })


    it("has no axe violations open with a lit item, filtered to nothing, and with groups", async () => {
      const user = userEvent.setup()
      for (const [Example, name, keys] of [
        [ComboboxDemoExample, "Framework", "{ArrowDown}{ArrowDown}"],
        [ComboboxDemoExample, "Framework", "zzz"],
        [ComboboxGroupsExample, "Time zone", "{ArrowDown}"],
        [ComboboxAutoHighlightExample, "City", "l"],
      ] as const) {
        const { container, unmount } = render(<Example />)
        screen.getByRole("combobox", { name }).focus()
        await user.keyboard(keys)
        await act(settle)
        await expectNoA11yViolations(container)
        const popup = document.querySelector("[data-slot=combobox-content]")
        if (popup) await expectNoA11yViolations(popup)
        await user.keyboard("{Escape}")
        unmount()
      }
    })
  })
})
