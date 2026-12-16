// Select's behaviour, one test per line of its list. Sources: the WAI-ARIA APG
// combobox (select-only) and listbox patterns, Base UI's Select (every part and prop,
// 1.8), and our own design decisions. What needs a real browser (where the list opens,
// sizes, colours, the pointer, forced colors, 320px) is in e2e/select.spec.ts.
import * as React from "react"
import { act, render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { Field, FieldLabel } from "@/components/ui/field"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import SelectBelowExample from "@/components/examples/select-below"
import SelectDemoExample from "@/components/examples/select-demo"
import SelectDisabledExample from "@/components/examples/select-disabled"
import SelectGroupExample from "@/components/examples/select-group"
import SelectGroupsExample from "@/components/examples/select-groups"
import SelectInvalidExample from "@/components/examples/select-invalid"
import SelectMultipleExample from "@/components/examples/select-multiple"
import SelectObjectsExample from "@/components/examples/select-objects"
import SelectReadOnlyExample from "@/components/examples/select-read-only"
import SelectScrollableExample from "@/components/examples/select-scrollable"
import SelectSizesExample from "@/components/examples/select-sizes"
import SelectVariantsExample from "@/components/examples/select-variants"
import { expectNoA11yViolations } from "./a11y"
import { settle } from "./patterns/input"

const examples = [
  SelectDemoExample,
  SelectVariantsExample,
  SelectSizesExample,
  SelectGroupsExample,
  SelectScrollableExample,
  SelectMultipleExample,
  SelectObjectsExample,
  SelectBelowExample,
  SelectReadOnlyExample,
  SelectInvalidExample,
  SelectDisabledExample,
  SelectGroupExample,
]

const fruits = [
  { label: "Apple", value: "apple" },
  { label: "Banana", value: "banana" },
  { label: "Grapes", value: "grapes" },
]

function Fruit({
  size,
  onValueChange,
  ...props
}: Partial<React.ComponentProps<typeof SelectTrigger>> & { onValueChange?: (value: string | null) => void }) {
  return (
    <Select items={fruits} defaultValue="banana" name="fruit" onValueChange={onValueChange}>
      <SelectTrigger aria-label="Fruit" size={size} {...props}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>Fruit</SelectLabel>
          {fruits.map((fruit) => (
            <SelectItem key={fruit.value} value={fruit.value} disabled={fruit.value === "grapes"}>
              {fruit.label}
            </SelectItem>
          ))}
        </SelectGroup>
        <SelectSeparator />
      </SelectContent>
    </Select>
  )
}

const five = ["Apple", "Banana", "Blueberry", "Grapes", "Pineapple"].map((label) => ({ label, value: label.toLowerCase() }))

type RootProps = {
  defaultValue?: string | string[] | null
  value?: string | string[] | null
  onValueChange?: (value: never) => void
  open?: boolean
  onOpenChange?: (open: boolean) => void
  multiple?: boolean
  readOnly?: boolean
  name?: string
}

/** Five fruit between two buttons; `disabledItem` disables one by its value. */
function Five({ disabledItem, ...props }: RootProps & { disabledItem?: string }) {
  return (
    <form data-testid="form">
      <button type="button">Before</button>
      <Select items={five} name="fruit" {...(props as object)}>
        <SelectTrigger aria-label="Fruit">
          <SelectValue placeholder="Pick a fruit" />
        </SelectTrigger>
        <SelectContent>
          {five.map((fruit) => (
            <SelectItem key={fruit.value} value={fruit.value} disabled={fruit.value === disabledItem}>
              {fruit.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <button type="button">After</button>
    </form>
  )
}

const trigger = (name: string | RegExp = "Fruit") => screen.getByRole("combobox", { name })
const valueOf = (name: string | RegExp = "Fruit") => trigger(name).querySelector("[data-slot=select-value]")?.textContent
const option = (name: string) => screen.getByRole("option", { name })
const focused = () => document.activeElement?.textContent
const formValue = () => new FormData(screen.getByTestId("form") as HTMLFormElement).getAll("fruit")
const isOpen = () => expect(trigger()).toHaveAttribute("aria-expanded", "true")
const isClosed = () => expect(trigger()).toHaveAttribute("aria-expanded", "false")

/** Focus the trigger, then press each key, letting Base UI settle between them. */
async function press(user: ReturnType<typeof userEvent.setup>, ...keys: string[]) {
  if (!trigger().contains(document.activeElement) && !document.querySelector("[role=listbox]")) trigger().focus()
  for (const key of keys) {
    await user.keyboard(key)
    await act(settle)
  }
}

describe("Select", () => {
  describe("opening and closing", () => {
    it("opens on a click, picks an item and reports it", async () => {
      const user = userEvent.setup()
      const onValueChange = vi.fn()
      render(<Fruit onValueChange={onValueChange} />)
      await user.click(screen.getByRole("combobox", { name: "Fruit" }))
      const listbox = await screen.findByRole("listbox")
      expect(within(listbox).getByRole("option", { name: "Banana" })).toHaveAttribute("aria-selected", "true")
      await user.click(within(listbox).getByRole("option", { name: "Apple" }))
      expect(onValueChange.mock.calls[0][0]).toBe("apple")
      await waitFor(() =>
        expect(screen.getByRole("combobox", { name: "Fruit" }).querySelector("[data-slot=select-value]")).toHaveTextContent("Apple"),
      )
    })


    it("opens on Down Arrow on the chosen item, or the first when nothing is chosen", async () => {
      const user = userEvent.setup()
      const { unmount } = render(<Five defaultValue="grapes" />)
      await press(user, "{ArrowDown}")
      isOpen()
      expect(option("Grapes")).toHaveFocus()
      unmount()
      render(<Five />)
      await press(user, "{ArrowDown}")
      expect(option("Apple")).toHaveFocus()
    })

    it("opens on Up Arrow on the chosen item, or the last when nothing is chosen", async () => {
      const user = userEvent.setup()
      const { unmount } = render(<Five defaultValue="grapes" />)
      await press(user, "{ArrowUp}")
      expect(option("Grapes")).toHaveFocus()
      unmount()
      render(<Five />)
      await press(user, "{ArrowUp}")
      expect(option("Pineapple")).toHaveFocus()
    })

    it("opens on Enter, Space and Alt+Down Arrow on the chosen item", async () => {
      const user = userEvent.setup()
      for (const key of ["{Enter}", " ", "{Alt>}{ArrowDown}{/Alt}"]) {
        const { unmount } = render(<Five defaultValue="blueberry" />)
        await press(user, key)
        isOpen()
        expect(option("Blueberry")).toHaveFocus()
        unmount()
      }
    })

    it("chooses the focused item with Enter, closes, and returns focus to the trigger", async () => {
      const user = userEvent.setup()
      render(<Five defaultValue="apple" />)
      await press(user, "{ArrowDown}", "{ArrowDown}", "{Enter}")
      isClosed()
      expect(trigger()).toHaveFocus()
      expect(valueOf()).toBe("Banana")
      expect(formValue()).toEqual(["banana"])
    })

    it("chooses the focused item with Space too", async () => {
      const user = userEvent.setup()
      render(<Five defaultValue="apple" />)
      await press(user, "{ArrowDown}", "{ArrowDown}", " ")
      isClosed()
      expect(valueOf()).toBe("Banana")
    })

    it("closes on Escape without changing the value and returns focus to the trigger", async () => {
      const user = userEvent.setup()
      render(<Five defaultValue="apple" />)
      await press(user, "{ArrowDown}", "{ArrowDown}", "{Escape}")
      isClosed()
      expect(trigger()).toHaveFocus()
      expect(valueOf()).toBe("Apple")
    })

    it("closes on Tab without changing the value, focus moving on", { tags: ["@enhancement"] }, async () => {
      const user = userEvent.setup()
      render(<Five defaultValue="apple" />)
      await press(user, "{ArrowDown}", "{ArrowDown}", "{Tab}")
      isClosed()
      expect(screen.getByRole("button", { name: "After" })).toHaveFocus()
      expect(valueOf()).toBe("Apple")
    })

    it("closes when a click lands outside, the value as it was", async () => {
      const user = userEvent.setup()
      render(<Five defaultValue="apple" />)
      await user.click(trigger())
      await act(settle)
      isOpen()
      await user.click(document.body)
      await act(settle)
      isClosed()
      expect(valueOf()).toBe("Apple")
    })

    it("follows value when controlled and reports each change with onValueChange", async () => {
      const user = userEvent.setup()
      const onValueChange = vi.fn()
      function Controlled() {
        const [value, setValue] = React.useState<string | null>("apple")
        return (
          <>
            <Five
              value={value}
              onValueChange={((next: string | null) => {
                onValueChange(next)
                setValue(next)
              }) as never}
            />
            <button type="button" onClick={() => setValue("pineapple")}>
              Set from outside
            </button>
          </>
        )
      }
      render(<Controlled />)
      await press(user, "{ArrowDown}", "{ArrowDown}", "{Enter}")
      expect(onValueChange).toHaveBeenLastCalledWith("banana")
      expect(valueOf()).toBe("Banana")
      await user.click(screen.getByRole("button", { name: "Set from outside" }))
      expect(valueOf()).toBe("Pineapple")
    })

    it("keeps the value as it was when controlled and the change is not taken", async () => {
      const user = userEvent.setup()
      const onValueChange = vi.fn()
      render(<Five value="apple" onValueChange={onValueChange as never} />)
      await press(user, "{ArrowDown}", "{ArrowDown}", "{Enter}")
      expect(onValueChange).toHaveBeenCalledWith("banana", expect.anything())
      expect(valueOf()).toBe("Apple")
    })

    it("follows open when controlled and reports each change with onOpenChange", async () => {
      const user = userEvent.setup()
      const onOpenChange = vi.fn()
      function Controlled() {
        const [open, setOpen] = React.useState(true)
        return (
          <Five
            defaultValue="apple"
            open={open}
            onOpenChange={(next) => {
              onOpenChange(next)
              setOpen(next)
            }}
          />
        )
      }
      render(<Controlled />)
      await act(settle)
      isOpen()
      await user.keyboard("{Escape}")
      await act(settle)
      expect(onOpenChange).toHaveBeenLastCalledWith(false)
      isClosed()
    })
  })

  describe("keyboard in the list", () => {
    it("moves focus down and up with the arrow keys, staying put at either end", async () => {
      const user = userEvent.setup()
      render(<Five defaultValue="banana" />)
      await press(user, "{ArrowDown}", "{ArrowDown}")
      expect(focused()).toBe("Blueberry")
      await press(user, "{ArrowUp}", "{ArrowUp}")
      expect(focused()).toBe("Apple")
      await press(user, "{ArrowUp}")
      expect(focused()).toBe("Apple")
      await press(user, "{End}", "{ArrowDown}")
      expect(focused()).toBe("Pineapple")
      isOpen()
    })

    it("moves focus to the first and last item with Home and End", async () => {
      const user = userEvent.setup()
      render(<Five defaultValue="grapes" />)
      await press(user, "{ArrowDown}", "{Home}")
      expect(focused()).toBe("Apple")
      await press(user, "{End}")
      expect(focused()).toBe("Pineapple")
    })

    it("jumps to the next item starting with a typed letter", async () => {
      const user = userEvent.setup()
      render(<Five defaultValue="apple" />)
      await press(user, "{ArrowDown}", "p")
      expect(focused()).toBe("Pineapple")
    })

    it("jumps to the item starting with letters typed in quick succession", async () => {
      const user = userEvent.setup()
      render(<Five defaultValue="apple" />)
      await press(user, "{ArrowDown}", "bl")
      expect(focused()).toBe("Blueberry")
    })

    it("reaches a disabled item with the arrow keys, says it is disabled, and never chooses it", async () => {
      const user = userEvent.setup()
      render(<Five defaultValue="apple" disabledItem="banana" />)
      await press(user, "{ArrowDown}", "{ArrowDown}")
      expect(option("Banana")).toHaveFocus()
      expect(option("Banana")).toHaveAttribute("aria-disabled", "true")
      await press(user, "{Enter}", " ")
      expect(valueOf()).toBe("Apple")
      await user.click(option("Banana"))
      await act(settle)
      expect(valueOf()).toBe("Apple")
    })

    it("skips a disabled item when typing", async () => {
      const user = userEvent.setup()
      render(<Five defaultValue="apple" disabledItem="banana" />)
      await press(user, "{ArrowDown}", "b")
      expect(focused()).toBe("Blueberry")
    })

    it("keeps the chosen item selected while focus moves, until Enter", async () => {
      const user = userEvent.setup()
      render(<Five defaultValue="apple" />)
      await press(user, "{ArrowDown}", "{ArrowDown}", "{ArrowDown}")
      expect(option("Blueberry")).toHaveFocus()
      expect(option("Blueberry")).toHaveAttribute("aria-selected", "false")
      expect(option("Apple")).toHaveAttribute("aria-selected", "true")
      expect(valueOf()).toBe("Apple")
    })

    it("chooses the next item starting with a letter typed on the closed trigger, as a native select", async () => {
      const user = userEvent.setup()
      render(<Five defaultValue="apple" />)
      await press(user, "g")
      isClosed()
      expect(valueOf()).toBe("Grapes")
    })

    it("chooses the item starting with letters typed in quick succession on the closed trigger", async () => {
      const user = userEvent.setup()
      render(<Five defaultValue="apple" />)
      await press(user, "bl")
      expect(valueOf()).toBe("Blueberry")
    })

    it("treats Alt+Up Arrow as Up Arrow, the list staying open until Escape", async () => {
      const user = userEvent.setup()
      render(<Five defaultValue="grapes" />)
      await press(user, "{ArrowDown}", "{Alt>}{ArrowUp}{/Alt}")
      isOpen()
      expect(focused()).toBe("Blueberry")
      await press(user, "{Escape}")
      isClosed()
      expect(trigger()).toHaveFocus()
    })
  })

  describe("multiple", () => {
    it("with multiple shows the first choice and how many more, and keeps the list open", async () => {
      const user = userEvent.setup()
      render(
        <form data-testid="form">
          <SelectMultipleExample />
        </form>,
      )
      const trigger = screen.getByRole("combobox", { name: /Languages/ })
      const value = () => trigger.querySelector("[data-slot=select-value]")
      expect(value()).toHaveTextContent(/^JavaScript \(\+1 more\)$/)
      // Room for the longest label with the longest count.
      const sizers = [...trigger.querySelectorAll("[data-slot=select-value-sizer] > [aria-hidden=true]")]
      expect(sizers.map((s) => s.textContent)).toContain("TypeScript (+4 more)")
      await user.click(trigger)
      const listbox = await screen.findByRole("listbox")
      expect(listbox).toHaveAttribute("aria-multiselectable", "true")
      await user.click(within(listbox).getByRole("option", { name: "Rust" }))
      expect(screen.getByRole("listbox")).toBeInTheDocument()
      await waitFor(() => expect(value()).toHaveTextContent(/^JavaScript \(\+2 more\)$/))
      await user.keyboard("{Escape}")
      const form = new FormData(screen.getByTestId("form") as HTMLFormElement)
      expect(form.getAll("languages").sort()).toEqual(["javascript", "rust", "typescript"])
    })


    it("with multiple and nothing chosen shows the placeholder, and translates the count", () => {
      const items = [
        { label: "Apple", value: "apple" },
        { label: "Pear", value: "pear" },
      ]
      const { unmount } = render(
        <Select items={items} multiple defaultValue={[]}>
          <SelectTrigger aria-label="Fruit">
            <SelectValue placeholder="Pick fruit" />
          </SelectTrigger>
        </Select>,
      )
      const value = () => screen.getByRole("combobox").querySelector("[data-slot=select-value]")
      expect(value()).toHaveTextContent("Pick fruit")
      expect(value()).toHaveAttribute("data-placeholder")
      unmount()
      render(
        <Select items={items} multiple defaultValue={["apple", "pear"]}>
          <SelectTrigger aria-label="Fruit">
            <SelectValue formatMore={(n) => ` y ${n} más`} />
          </SelectTrigger>
        </Select>,
      )
      expect(value()).toHaveTextContent(/^Apple y 1 más$/)
    })


    it("with multiple opens on the first chosen item, or the first item when nothing is chosen", async () => {
      const user = userEvent.setup()
      const { unmount } = render(<Five multiple defaultValue={["blueberry", "grapes"]} />)
      await press(user, "{ArrowDown}")
      expect(option("Blueberry")).toHaveFocus()
      unmount()
      render(<Five multiple defaultValue={[]} />)
      await press(user, "{ArrowDown}")
      expect(option("Apple")).toHaveFocus()
    })

    it("with multiple toggles the focused item with Space or Enter and keeps the list open", async () => {
      const user = userEvent.setup()
      render(<Five multiple defaultValue={["apple"]} />)
      await press(user, "{ArrowDown}", "{ArrowDown}", " ")
      isOpen()
      expect(option("Banana")).toHaveAttribute("aria-selected", "true")
      await press(user, "{ArrowDown}", "{Enter}")
      expect(option("Blueberry")).toHaveAttribute("aria-selected", "true")
      await press(user, "{Home}", " ")
      expect(option("Apple")).toHaveAttribute("aria-selected", "false")
      isOpen()
      expect(formValue().sort()).toEqual(["banana", "blueberry"])
    })

    it("with multiple marks the list multiselectable and every chosen item selected", async () => {
      const user = userEvent.setup()
      render(<Five multiple defaultValue={["apple", "grapes"]} />)
      await press(user, "{ArrowDown}")
      const listbox = screen.getByRole("listbox")
      expect(listbox).toHaveAttribute("aria-multiselectable", "true")
      const selected = within(listbox).getAllByRole("option", { selected: true }).map((o) => o.textContent)
      expect(selected).toEqual(["Apple", "Grapes"])
    })
  })

  describe("disabled", () => {
    it("is disabled by its Field, yet stays focusable so a tooltip can say why", { tags: ["@enhancement"] }, async () => {
      const user = userEvent.setup()
      render(<SelectDisabledExample />)
      const trigger = screen.getByRole("combobox", { name: /Region/ })
      expect(trigger).not.toHaveAttribute("disabled")
      expect(trigger).toHaveAttribute("aria-disabled", "true")
      expect(trigger).toHaveAttribute("data-disabled")
      await user.tab()
      expect(trigger).toHaveFocus()
      // Nothing opens it or changes it: pointer, keys, typeahead.
      await user.click(trigger)
      for (const key of ["{Enter}", " ", "{ArrowDown}", "{ArrowUp}", "u"]) await user.keyboard(key)
      expect(screen.queryByRole("listbox")).toBeNull()
      expect(trigger.querySelector("[data-slot=select-value]")).toHaveTextContent("Europe (Frankfurt)")
    })


    it("takes a Tooltip on a disabled trigger that says why, read with it", { tags: ["@enhancement"] }, async () => {
      const user = userEvent.setup()
      render(<SelectDisabledExample />)
      const trigger = screen.getByRole("combobox", { name: /Plan/ })
      expect(trigger).toHaveAttribute("aria-disabled", "true")
      expect(trigger).toHaveAttribute("data-slot", "select-trigger")
      expect(trigger).toHaveAccessibleDescription("Only owners can change the plan")
      await user.tab()
      await user.tab()
      expect(trigger).toHaveFocus()
      await user.keyboard("{ArrowDown}")
      expect(screen.queryByRole("listbox")).toBeNull()
    })


    it("is disabled on its own too, and leaves its value out of the form", { tags: ["@enhancement"] }, async () => {
      const user = userEvent.setup()
      render(
        <form data-testid="form">
          <Select items={fruits} defaultValue="banana" name="fruit" disabled>
            <SelectTrigger aria-label="Fruit">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {fruits.map((fruit) => (
                <SelectItem key={fruit.value} value={fruit.value}>
                  {fruit.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </form>,
      )
      const trigger = screen.getByRole("combobox", { name: "Fruit" })
      await user.tab()
      expect(trigger).toHaveFocus()
      await user.click(trigger)
      await user.keyboard("{ArrowDown}")
      expect(screen.queryByRole("listbox")).toBeNull()
      expect(new FormData(screen.getByTestId("form") as HTMLFormElement).get("fruit")).toBeNull()
    })


    it("keeps a disabled trigger in the Tab order when a render is passed, element or function", { tags: ["@enhancement"] }, async () => {
      const user = userEvent.setup()
      const content = (
        <SelectContent>
          {fruits.map((fruit) => (
            <SelectItem key={fruit.value} value={fruit.value}>
              {fruit.label}
            </SelectItem>
          ))}
        </SelectContent>
      )
      render(
        <>
          <Select items={fruits} disabled>
            <SelectTrigger aria-label="As element" render={<button data-custom="element" />}>
              <SelectValue />
            </SelectTrigger>
            {content}
          </Select>
          <Select items={fruits} disabled>
            <SelectTrigger aria-label="As function" render={(props) => <button {...props} data-custom="function" />}>
              <SelectValue />
            </SelectTrigger>
            {content}
          </Select>
        </>,
      )
      for (const name of ["As element", "As function"]) {
        const trigger = screen.getByRole("combobox", { name })
        expect(trigger).toHaveAttribute("data-custom")
        expect(trigger).not.toBeDisabled()
        expect(trigger).toHaveAttribute("aria-disabled", "true")
        expect(trigger).toHaveAttribute("data-slot", "select-trigger")
      }
      await user.tab()
      expect(screen.getByRole("combobox", { name: "As element" })).toHaveFocus()
      await user.tab()
      expect(screen.getByRole("combobox", { name: "As function" })).toHaveFocus()
    })

  })

  describe("read-only", { tags: ["@enhancement"] }, () => {
    it("says it is read-only, sends its value with the form and opens to look", async () => {
      const user = userEvent.setup()
      render(<Five readOnly defaultValue="banana" />)
      expect(trigger()).toHaveAttribute("aria-readonly", "true")
      expect(trigger()).toHaveAttribute("data-readonly")
      expect(formValue()).toEqual(["banana"])
      await user.click(trigger())
      await act(settle)
      isOpen()
      expect(option("Banana")).toHaveAttribute("aria-selected", "true")
    })

    it("changes nothing on a click on an item, Enter, Space or a typed letter, open or closed", async () => {
      const user = userEvent.setup()
      render(<Five readOnly defaultValue="banana" />)
      await press(user, "g")
      expect(valueOf()).toBe("Banana")
      await press(user, "{ArrowDown}", "{ArrowDown}", "{Enter}")
      await press(user, "{ArrowDown}", " ")
      if (!document.querySelector("[role=listbox]")) await press(user, "{ArrowDown}")
      await user.click(option("Apple"))
      await act(settle)
      expect(valueOf()).toBe("Banana")
      expect(formValue()).toEqual(["banana"])
    })

    it("drops the pointer and every hover on a read-only trigger", () => {
      render(<SelectReadOnlyExample />)
      const readOnly = trigger(/Billing currency/)
      expect(readOnly).toHaveClass("data-readonly:cursor-default")
      for (const hover of readOnly.className.split(" ").filter((c) => c.includes("hover:"))) expect(hover).toContain("not-data-readonly")
    })
  })

  describe("structure", () => {
    it("is a combobox trigger with its slots, showing the chosen item's label", () => {
      render(<Fruit />)
      const trigger = screen.getByRole("combobox", { name: "Fruit" })
      expect(trigger.tagName).toBe("BUTTON")
      expect(trigger).toHaveAttribute("data-slot", "select-trigger")
      expect(trigger).toHaveAttribute("data-select-variant", "soft")
      expect(trigger).not.toHaveAttribute("data-variant")
      expect(trigger).toHaveAttribute("data-size", "default")
      expect(trigger.querySelector("[data-slot=select-value]")).toHaveTextContent("Banana")
      expect(trigger.querySelector("[data-slot=select-icon] svg")).toHaveAttribute("aria-hidden", "true")
    })


    it("is a combobox button in the Tab order that keeps focus on itself", async () => {
      const user = userEvent.setup()
      render(<Five defaultValue="apple" />)
      await user.tab()
      await user.tab()
      expect(trigger()).toHaveFocus()
      expect(trigger().tagName).toBe("BUTTON")
      expect(trigger()).not.toHaveAttribute("aria-activedescendant")
    })

    it("points the trigger at its open list with aria-controls and says whether it is open", async () => {
      const user = userEvent.setup()
      render(<Five defaultValue="apple" />)
      isClosed()
      await press(user, "{ArrowDown}")
      isOpen()
      expect(trigger().getAttribute("aria-controls")).toBe(screen.getByRole("listbox").id)
      expect(trigger()).not.toHaveAttribute("aria-owns")
      await press(user, "{Escape}")
      isClosed()
    })

    it("opens a listbox, as aria-haspopup says", async () => {
      const user = userEvent.setup()
      render(<Five />)
      expect(trigger()).toHaveAttribute("aria-haspopup", "listbox")
      await press(user, "{ArrowDown}")
      expect(screen.getByRole("listbox")).toBeVisible()
    })

    it("says nothing of autocomplete: the list is the same whatever is typed", () => {
      render(<Five />)
      expect(trigger()).not.toHaveAttribute("aria-autocomplete")
    })

    it("holds every option in the listbox, directly or in a group named by its SelectLabel", async () => {
      const user = userEvent.setup()
      render(<SelectGroupsExample />)
      await user.click(trigger(/Produce/))
      const listbox = await screen.findByRole("listbox")
      const groups = within(listbox).getAllByRole("group")
      expect(within(listbox).getByRole("group", { name: "Fruit" })).toBeInTheDocument()
      expect(within(listbox).getByRole("group", { name: "Vegetables" })).toBeInTheDocument()
      for (const group of groups) expect(within(group).getAllByRole("option").length).toBeGreaterThan(0)
      for (const item of document.querySelectorAll("[role=option]")) expect(listbox.contains(item)).toBe(true)
    })

    it("marks the chosen option aria-selected and every other selectable one not, never aria-checked", async () => {
      const user = userEvent.setup()
      render(<Five defaultValue="grapes" />)
      await press(user, "{ArrowDown}")
      const options = screen.getAllByRole("option")
      expect(options.map((o) => o.getAttribute("aria-selected"))).toEqual(["false", "false", "false", "true", "false"])
      for (const o of options) expect(o).not.toHaveAttribute("aria-checked")
      expect(screen.getByRole("listbox")).not.toHaveAttribute("aria-multiselectable", "true")
    })

    it("keeps the options out of the page's Tab order: only the focused one takes focus, and Tab leaves the list", async () => {
      const user = userEvent.setup()
      render(<Five defaultValue="apple" />)
      await press(user, "{ArrowDown}", "{ArrowDown}")
      expect(screen.getAllByRole("option").map((o) => o.getAttribute("tabindex"))).toEqual(["-1", "0", "-1", "-1", "-1"])
      await press(user, "{Tab}")
      expect(screen.getByRole("button", { name: "After" })).toHaveFocus()
      await user.tab({ shift: true })
      expect(trigger()).toHaveFocus()
    })

    it("is labelled by its Field", () => {
      render(
        <Field>
          <FieldLabel>Fruit</FieldLabel>
          <Select items={fruits} defaultValue="apple">
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="apple">Apple</SelectItem>
            </SelectContent>
          </Select>
        </Field>,
      )
      expect(screen.getByRole("combobox", { name: /Fruit/ })).toBeInTheDocument()
    })


    it("is labelled by aria-label when it stands alone", () => {
      render(<SelectVariantsExample />)
      expect(trigger("Sort, outline")).toHaveAttribute("aria-label", "Sort, outline")
    })

    it("names the list after the trigger, by its FieldLabel or aria-label", async () => {
      const user = userEvent.setup()
      const { unmount } = render(<SelectDemoExample />)
      await user.click(trigger(/Fruit/))
      await waitFor(() => expect(screen.getByRole("listbox")).toHaveAccessibleName("Fruit"))
      unmount()
      render(<Five />)
      await press(user, "{ArrowDown}")
      await waitFor(() => expect(screen.getByRole("listbox")).toHaveAccessibleName("Fruit"))
    })

    it("marks a disabled item, a group label and a separator", async () => {
      const user = userEvent.setup()
      render(<Fruit />)
      await user.click(screen.getByRole("combobox", { name: "Fruit" }))
      const listbox = await screen.findByRole("listbox")
      expect(within(listbox).getByRole("option", { name: "Grapes" })).toHaveAttribute("aria-disabled", "true")
      expect(within(listbox).getByRole("group", { name: "Fruit" })).toHaveAttribute("data-slot", "select-group")
      // Inside a listbox a separator is only visual: Base UI gives it role="presentation".
      expect(document.querySelector("[data-slot=select-separator]")).toHaveAttribute("role", "presentation")
    })


    it("shows the placeholder, muted, until something is chosen", () => {
      render(<SelectGroupsExample />)
      const trigger = screen.getByRole("combobox", { name: "Produce" })
      expect(trigger.querySelector("[data-slot=select-value]")).toHaveTextContent("Select produce")
      expect(trigger.querySelector("[data-slot=select-value]")).toHaveAttribute("data-placeholder")
      expect(trigger).toHaveClass("**:data-placeholder:text-muted-foreground")
    })


    it("submits its value with the form", () => {
      render(
        <form data-testid="form">
          <Fruit />
        </form>,
      )
      expect(new FormData(screen.getByTestId("form") as HTMLFormElement).get("fruit")).toBe("banana")
    })


    it("is invalid in an invalid Field", () => {
      render(<SelectInvalidExample />)
      expect(screen.getByRole("combobox", { name: /Plan/ })).toHaveAttribute("aria-invalid", "true")
    })

  })

  describe("our parts", () => {
    it("holds room for its longest label, so it never changes width with the choice", () => {
      render(<SelectGroupsExample />)
      const trigger = screen.getByRole("combobox", { name: "Produce" })
      const sizers = [...trigger.querySelectorAll("[data-slot=select-value-sizer] > [aria-hidden=true]")]
      // The placeholder and every item, invisible, in the value's grid cell.
      expect(sizers[0]).toHaveTextContent("Select produce")
      expect(sizers.length).toBeGreaterThan(2)
      for (const sizer of sizers) expect(sizer).toHaveClass("invisible", "col-start-1", "row-start-1")
      // The trigger's name stays its label alone.
      expect(trigger).toHaveAccessibleName("Produce")
    })


    it("takes variant, size and shape on the trigger", () => {
      render(<Fruit variant="outline" size="lg" shape="pill" />)
      const trigger = screen.getByRole("combobox", { name: "Fruit" })
      expect(trigger).toHaveAttribute("data-select-variant", "outline")
      expect(trigger).toHaveAttribute("data-shape", "pill")
      expect(trigger).toHaveClass("h-10", "rounded-full", "border")
    })


    it("passes the trigger's size to the list", async () => {
      const user = userEvent.setup()
      render(<Fruit size="xs" />)
      await user.click(screen.getByRole("combobox", { name: "Fruit" }))
      const listbox = await screen.findByRole("listbox")
      expect(listbox.closest("[data-slot=select-content]")).toHaveAttribute("data-size", "xs")
      expect(within(listbox).getByRole("option", { name: "Apple" })).toHaveClass("in-data-[size=xs]:h-6")
    })


    it("joins a ButtonGroup as a field", () => {
      render(<SelectGroupExample />)
      const group = screen.getByRole("group", { name: "Price" })
      const trigger = screen.getByRole("combobox", { name: "Currency" })
      expect(trigger.parentElement).toBe(group)
      expect(group.className).toContain("[data-select-variant=soft]")
    })


    it("is joined in a ButtonGroup past what Base UI renders after the trigger, open or closed", async () => {
      const user = userEvent.setup()
      render(<SelectGroupExample />)
      const price = screen.getByRole("group", { name: "Price" })
      const weight = screen.getByRole("group", { name: "Weight" })
      // The group's own selectors, read from its classes and run against the real DOM.
      const rule = (group: HTMLElement, prefix: string, util: string) => {
        const cls = group.className.split(" ").find((c) => c.startsWith(`${prefix}[&>`) && c.endsWith(`]:${util}`))!
        return `:scope>${cls.slice(prefix.length + 3, cls.length - util.length - 2)}`
      }
      // Two fields side by side: the second steps over the first's edge.
      const seam = (group: HTMLElement) => [
        ...group.querySelectorAll(rule(group, "data-[orientation=horizontal]:", "-ms-px")),
      ]
      const squaredEnd = (group: HTMLElement) => [...group.querySelectorAll(rule(group, "", "rounded-e-none"))]
      const priceInput = within(price).getByRole("textbox", { name: "Price" }).closest("[data-slot=input]")
      const unit = screen.getByRole("combobox", { name: "Unit" })

      // Closed: a hidden input sits between the trigger and the Input beside it.
      expect(screen.getByRole("combobox", { name: "Currency" }).nextElementSibling).toHaveAttribute("aria-hidden", "true")
      expect(seam(price)).toEqual([priceInput])
      expect(squaredEnd(weight)).not.toContain(unit)

      // Open: Base UI adds its focus guards there too, and the seam must hold.
      await user.click(screen.getByRole("combobox", { name: "Currency" }))
      await screen.findByRole("listbox")
      expect(price.querySelector("[data-base-ui-focus-guard]")).not.toBeNull()
      expect(seam(price)).toEqual([priceInput])
      await user.keyboard("{Escape}")

      await user.click(unit)
      await screen.findByRole("listbox")
      expect(weight.querySelector("[data-base-ui-focus-guard]")).not.toBeNull()
      expect(squaredEnd(weight)).not.toContain(unit)
    })


    it("shows an object value's label from items, a copy matched by isItemEqualToValue, one or several", () => {
      type Method = { id: string; name: string }
      const methods: Method[] = [
        { id: "standard", name: "Standard" },
        { id: "express", name: "Express" },
        { id: "pickup", name: "Pickup" },
      ]
      const items = methods.map((method) => ({ label: method.name, value: method }))
      const equal = (item: Method, value: Method) => item.id === value.id
      const { unmount } = render(
        <Select items={items} defaultValue={{ ...methods[1] }} isItemEqualToValue={equal}>
          <SelectTrigger aria-label="Shipping">
            <SelectValue />
          </SelectTrigger>
        </Select>,
      )
      expect(valueOf("Shipping")).toBe("Express")
      unmount()
      render(
        <Select items={items} multiple defaultValue={[{ ...methods[1] }, { ...methods[2] }]} isItemEqualToValue={equal}>
          <SelectTrigger aria-label="Shipping">
            <SelectValue />
          </SelectTrigger>
        </Select>,
      )
      expect(valueOf("Shipping")).toBe("Express (+1 more)")
    })

    it("shows itemToStringLabel's label for object values with no items, one or several", () => {
      const label = (method: { name: string }) => method.name
      const { unmount } = render(
        <Select defaultValue={{ name: "Express" }} itemToStringLabel={label}>
          <SelectTrigger aria-label="Shipping">
            <SelectValue />
          </SelectTrigger>
        </Select>,
      )
      expect(valueOf("Shipping")).toBe("Express")
      unmount()
      render(
        <Select multiple defaultValue={[{ name: "Express" }, { name: "Pickup" }]} itemToStringLabel={label}>
          <SelectTrigger aria-label="Shipping">
            <SelectValue />
          </SelectTrigger>
        </Select>,
      )
      expect(valueOf("Shipping")).toBe("Express (+1 more)")
    })

    it("shows the objects example's saved copy by its label, chosen in the list, and sends its id", async () => {
      const user = userEvent.setup()
      render(
        <form data-testid="form">
          <SelectObjectsExample />
        </form>,
      )
      expect(valueOf(/Shipping/)).toBe("Express")
      expect(new FormData(screen.getByTestId("form") as HTMLFormElement).get("shipping")).toBe("express")
      await user.click(trigger(/Shipping/))
      expect(await screen.findByRole("option", { name: "Express" })).toHaveAttribute("aria-selected", "true")
      await user.click(option("Pick up in store"))
      await act(settle)
      expect(valueOf(/Shipping/)).toBe("Pick up in store")
      expect(new FormData(screen.getByTestId("form") as HTMLFormElement).get("shipping")).toBe("pickup")
    })

    it("passes a function className through on the trigger and items, with their state", async () => {
      const user = userEvent.setup()
      render(
        <Select items={fruits} defaultValue="apple">
          <SelectTrigger aria-label="Fruit" className={((state: { open: boolean }) => (state.open ? "is-open" : "is-shut")) as never}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {fruits.map((fruit) => (
              <SelectItem key={fruit.value} value={fruit.value} className={(state) => (state.selected ? "is-chosen" : "")}>
                {fruit.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>,
      )
      expect(trigger()).toHaveClass("is-shut", "h-9")
      await user.click(trigger())
      await act(settle)
      expect(trigger()).toHaveClass("is-open")
      expect(option("Apple")).toHaveClass("is-chosen", "rounded-sm")
      expect(option("Banana")).not.toHaveClass("is-chosen")
    })

    it("warns in development when nothing names the trigger", { tags: ["@enhancement"] }, async () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
      render(
        <>
          <Select items={fruits} defaultValue="apple">
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
          </Select>
          <Select items={fruits} defaultValue="apple">
            <SelectTrigger aria-label="Named">
              <SelectValue />
            </SelectTrigger>
          </Select>
        </>,
      )
      await act(settle)
      expect(warn).toHaveBeenCalledTimes(1)
      expect(String(warn.mock.calls[0][0])).toMatch(/SelectTrigger: it has no name/)
      warn.mockRestore()
    })

    it("raises no name warning in any docs example", { tags: ["@enhancement"] }, async () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
      for (const Example of examples) {
        const { unmount } = render(<Example />)
        await act(settle)
        unmount()
      }
      expect(warn.mock.calls.map((call) => String(call[0])).filter((m) => m.includes("SelectTrigger"))).toEqual([])
      warn.mockRestore()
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

    it("has no axe violations while open", async () => {
      const user = userEvent.setup()
      const { container } = render(<Fruit />)
      await user.click(screen.getByRole("combobox", { name: "Fruit" }))
      await screen.findByRole("listbox")
      await expectNoA11yViolations(container)
      // The list is portaled to the body, outside the container.
      await expectNoA11yViolations(document.querySelector("[data-slot=select-content]")!)
    })


    it("has no axe violations open with groups, with multiple, read-only, and with objects", async () => {
      const user = userEvent.setup()
      for (const [Example, name] of [
        [SelectGroupsExample, /Produce/],
        [SelectMultipleExample, /Languages/],
        [SelectReadOnlyExample, /Billing currency/],
        [SelectObjectsExample, /Shipping/],
      ] as const) {
        const { container, unmount } = render(<Example />)
        await user.click(trigger(name))
        await screen.findByRole("listbox")
        await act(settle)
        await expectNoA11yViolations(container)
        await expectNoA11yViolations(document.querySelector("[data-slot=select-content]")!)
        await user.keyboard("{Escape}")
        unmount()
      }
    })
  })
})
