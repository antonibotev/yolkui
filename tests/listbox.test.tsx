import * as React from "react"
import { act, fireEvent, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"

import { Listbox, ListboxGroup, ListboxGroupLabel, ListboxItem, ListboxItemIndicator, ListboxSeparator } from "@/components/ui/listbox"
import { examples } from "@/components/examples"
import { expectNoA11yViolations } from "./a11y"
import { checkPattern } from "./patterns/check-pattern"

const option = (name: string) => screen.getByRole("option", { name })
const chosen = () => screen.getAllByRole("option").filter((node) => node.getAttribute("aria-selected") === "true").map((node) => node.textContent)
const press = (key: string, init: KeyboardEventInit = {}) =>
  act(async () => {
    const target = document.activeElement!
    fireEvent.keyDown(target, { key, ...init })
    await Promise.resolve()
    fireEvent.keyUp(document.activeElement!, { key, ...init })
  })
const stops = () => screen.getAllByRole("option").filter((node) => node.tabIndex === 0)

const fruit = ["Apple", "Banana", "Cherry", "Date"]
function Fruit(props: Partial<React.ComponentProps<typeof Listbox>> & { disabledItem?: string }) {
  const { disabledItem, ...rest } = props
  return (
    <Listbox aria-label="Fruit" {...(rest as object)}>
      {fruit.map((name) => (
        <ListboxItem key={name} value={name} disabled={name === disabledItem}>
          {name}
          <ListboxItemIndicator />
        </ListboxItem>
      ))}
    </Listbox>
  )
}

afterEach(() => vi.restoreAllMocks())

describe("Listbox", () => {
  describe("the pattern", () => {
    it("passes the WAI-ARIA listbox pattern, single and multiple", async () => {
      const single = render(<Fruit />)
      await act(() => checkPattern(screen.getByRole("listbox"), "listbox"))
      single.unmount()
      render(<Fruit multiple />)
      await act(() => checkPattern(screen.getByRole("listbox"), "listbox"))
    })
  })

  describe("structure", () => {
    it("is a named list box of options, each saying whether it is chosen", () => {
      render(<Fruit defaultValue="Banana" />)
      const list = screen.getByRole("listbox", { name: "Fruit" })
      expect(list).toHaveAttribute("data-slot", "listbox")
      expect(list).toHaveAttribute("aria-orientation", "vertical")
      expect(list).not.toHaveAttribute("aria-multiselectable")
      expect(screen.getAllByRole("option").map((node) => node.getAttribute("aria-selected"))).toEqual(["false", "true", "false", "false"])
      expect(option("Banana")).toHaveAttribute("data-selected")
    })

    it("draws on the card's surface with 32px rows and 4px corners inside 8px ones", () => {
      render(<Fruit />)
      expect(screen.getByRole("listbox")).toHaveClass("rounded-lg", "bg-card", "p-1", "ring-1", "ring-hairline", "forced-colors:border")
      expect(option("Apple")).toHaveClass("min-h-8", "rounded-sm", "px-2", "focus-visible:outline-2", "focus-visible:outline-solid", "data-selected:bg-accent", "dark:data-selected:bg-muted")
    })

    it("shows the check only on a chosen option, and keeps its room on the others", () => {
      render(<Fruit defaultValue="Banana" />)
      const mark = (name: string) => option(name).querySelector("[data-slot=listbox-item-indicator]")!
      expect(mark("Banana")).not.toHaveClass("invisible")
      expect(mark("Apple")).toHaveClass("invisible", "size-3.5")
      expect(mark("Apple")).toHaveAttribute("aria-hidden", "true")
    })

    it("keeps the box itself out of the Tab order, also when it scrolls", () => {
      render(<Fruit className="max-h-20" />)
      expect(screen.getByRole("listbox")).toHaveAttribute("tabindex", "-1")
    })

    it("merges a className on every part", () => {
      const { container } = render(
        <Listbox aria-label="x" className="a">
          <ListboxGroup className="b">
            <ListboxGroupLabel className="c">Group</ListboxGroupLabel>
            <ListboxItem value="x" className="d">
              x<ListboxItemIndicator className="e" />
            </ListboxItem>
          </ListboxGroup>
          <ListboxSeparator className="f" />
        </Listbox>,
      )
      const pairs = { listbox: "a", "listbox-group": "b", "listbox-group-label": "c", "listbox-item": "d", "listbox-item-indicator": "e", "listbox-separator": "f" }
      for (const [name, className] of Object.entries(pairs)) expect(container.querySelector(`[data-slot=${name}]`), name).toHaveClass(className)
    })

    it("names a group by its label", () => {
      render(
        <Listbox aria-label="Time zone">
          <ListboxGroup>
            <ListboxGroupLabel>Europe</ListboxGroupLabel>
            <ListboxItem value="London">London</ListboxItem>
          </ListboxGroup>
        </Listbox>,
      )
      expect(screen.getByRole("group", { name: "Europe" })).toContainElement(option("London"))
    })
  })

  describe("a single list", () => {
    it("is one Tab stop: the chosen option, or the first", async () => {
      const user = userEvent.setup()
      const first = render(<Fruit />)
      await user.tab()
      expect(option("Apple")).toHaveFocus()
      expect(chosen()).toEqual([])
      first.unmount()
      render(
        <>
          <Fruit defaultValue="Cherry" />
          <button type="button">After</button>
        </>,
      )
      await user.tab()
      expect(option("Cherry")).toHaveFocus()
      expect(stops()).toEqual([option("Cherry")])
      await user.tab()
      expect(screen.getByRole("button", { name: "After" })).toHaveFocus()
    })

    it("enters a multiple list on the first option with nothing chosen, choosing nothing, and on its first chosen one otherwise", async () => {
      const user = userEvent.setup()
      const first = render(<Fruit multiple />)
      await user.tab()
      expect(option("Apple")).toHaveFocus()
      expect(chosen()).toEqual([])
      first.unmount()
      render(<Fruit multiple defaultValue={["Banana", "Date"]} />)
      await user.tab()
      expect(option("Banana")).toHaveFocus()
      expect(chosen()).toEqual(["Banana", "Date"])
    })

    it("chooses as the arrow keys, Home and End move", async () => {
      const onValueChange = vi.fn()
      render(<Fruit defaultValue="Apple" onValueChange={onValueChange} />)
      act(() => option("Apple").focus())
      await press("ArrowDown")
      expect(option("Banana")).toHaveFocus()
      expect(chosen()).toEqual(["Banana"])
      await press("End")
      expect(chosen()).toEqual(["Date"])
      await press("ArrowDown")
      expect(chosen()).toEqual(["Date"])
      await press("Home")
      await press("ArrowUp")
      expect(chosen()).toEqual(["Apple"])
      expect(onValueChange.mock.calls.map(([value]) => value)).toEqual(["Banana", "Date", "Apple"])
    })

    it("chooses on a press, and keeps the choice on a second press", () => {
      const onValueChange = vi.fn()
      render(<Fruit onValueChange={onValueChange} />)
      fireEvent.click(option("Cherry"))
      fireEvent.click(option("Cherry"))
      expect(chosen()).toEqual(["Cherry"])
      expect(onValueChange).toHaveBeenCalledTimes(1)
      expect(onValueChange).toHaveBeenCalledWith("Cherry")
    })

    it("jumps to the option that starts with a typed letter, and chooses it", async () => {
      render(<Fruit defaultValue="Apple" />)
      act(() => option("Apple").focus())
      await press("c")
      expect(option("Cherry")).toHaveFocus()
      expect(chosen()).toEqual(["Cherry"])
    })

    it("follows a value you hold", () => {
      const onValueChange = vi.fn()
      const { rerender } = render(<Fruit value="Apple" onValueChange={onValueChange} />)
      fireEvent.click(option("Date"))
      expect(onValueChange).toHaveBeenCalledWith("Date")
      expect(chosen()).toEqual(["Apple"])
      rerender(<Fruit value={null} onValueChange={onValueChange} />)
      expect(chosen()).toEqual([])
    })
  })

  describe("a multiple list", () => {
    it("says it takes several choices", () => {
      render(<Fruit multiple />)
      expect(screen.getByRole("listbox")).toHaveAttribute("aria-multiselectable", "true")
    })

    it("turns an option on and off with a press and with Space, while the arrow keys only move", async () => {
      const onValueChange = vi.fn()
      render(<Fruit multiple defaultValue={["Apple"]} onValueChange={onValueChange} />)
      fireEvent.click(option("Cherry"))
      expect(chosen()).toEqual(["Apple", "Cherry"])
      act(() => option("Cherry").focus())
      await press("ArrowDown")
      expect(option("Date")).toHaveFocus()
      expect(chosen()).toEqual(["Apple", "Cherry"])
      await press(" ")
      expect(chosen()).toEqual(["Apple", "Cherry", "Date"])
      await press(" ")
      expect(chosen()).toEqual(["Apple", "Cherry"])
      expect(onValueChange).toHaveBeenLastCalledWith(["Apple", "Cherry"])
    })

    it("chooses a range from the last chosen option with Shift and a press, keeping what was chosen", () => {
      render(<Fruit multiple />)
      fireEvent.click(option("Banana"))
      fireEvent.click(option("Date"), { shiftKey: true })
      expect(chosen()).toEqual(["Banana", "Cherry", "Date"])
    })

    it("chooses every option on Ctrl or Command with A, and none when all are chosen", async () => {
      render(<Fruit multiple disabledItem="Date" />)
      act(() => option("Apple").focus())
      await press("a", { ctrlKey: true })
      expect(chosen()).toEqual(["Apple", "Banana", "Cherry"])
      await press("a", { metaKey: true })
      expect(chosen()).toEqual([])
    })
  })

  describe("disabled", () => {
    it("keeps a disabled option on the arrows' path and never chooses it", async () => {
      const onValueChange = vi.fn()
      render(<Fruit defaultValue="Apple" disabledItem="Banana" onValueChange={onValueChange} />)
      expect(option("Banana")).toHaveAttribute("aria-disabled", "true")
      expect(option("Banana")).toHaveClass("aria-disabled:opacity-60", "aria-disabled:cursor-not-allowed")
      act(() => option("Apple").focus())
      await press("ArrowDown")
      expect(option("Banana")).toHaveFocus()
      expect(chosen()).toEqual(["Apple"])
      await press(" ")
      fireEvent.click(option("Banana"))
      expect(onValueChange).not.toHaveBeenCalled()
    })

    it("disables every option from the list, which then sends nothing", () => {
      const { container } = render(
        <form>
          <Fruit disabled name="fruit" defaultValue="Apple" />
        </form>,
      )
      expect(screen.getByRole("listbox")).toHaveAttribute("aria-disabled", "true")
      for (const node of screen.getAllByRole("option")) expect(node).toHaveAttribute("aria-disabled", "true")
      fireEvent.click(option("Cherry"))
      expect(chosen()).toEqual(["Apple"])
      expect(new FormData(container.querySelector("form")!).getAll("fruit")).toEqual([])
    })
  })

  describe("forms", () => {
    it("sends each chosen value under its name, outside the list box", () => {
      const { container } = render(
        <form>
          <Fruit multiple name="fruit" defaultValue={["Apple", "Date"]} />
        </form>,
      )
      const form = container.querySelector("form")!
      expect(new FormData(form).getAll("fruit")).toEqual(["Apple", "Date"])
      expect(screen.getByRole("listbox").querySelector("input")).toBeNull()
      fireEvent.click(option("Apple"))
      expect(new FormData(form).getAll("fruit")).toEqual(["Date"])
    })
  })

  describe("development warnings", () => {
    it("warns when nothing names the list, and not when something does", async () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
      render(<Fruit />)
      await new Promise((resolve) => requestAnimationFrame(() => resolve(null)))
      expect(warn).not.toHaveBeenCalled()
      render(<Fruit aria-label={undefined} />)
      await new Promise((resolve) => requestAnimationFrame(() => resolve(null)))
      expect(warn).toHaveBeenCalledWith(expect.stringContaining("Listbox: give it a name"))
    })

    it("throws when a part is outside its parent", () => {
      vi.spyOn(console, "error").mockImplementation(() => {})
      expect(() => render(<ListboxItem value="x">x</ListboxItem>)).toThrow("ListboxItem must be used within a <Listbox />")
      expect(() => render(<ListboxItemIndicator />)).toThrow("ListboxItemIndicator must be used within a <ListboxItem />")
    })
  })

  describe("examples", () => {
    const own = Object.entries(examples).filter(([name]) => name.startsWith("listbox-"))

    it("has an example for every case on its docs page", () => {
      expect(own.map(([name]) => name).sort()).toEqual(["demo", "disabled", "form", "groups", "icons", "multiple", "rtl", "scroll"].map((name) => `listbox-${name}`))
    })

    it.each(own)("%s is a named list box that passes the pattern, with no axe violations and no warning", async (_name, Example) => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
      const { container } = render(<Example />)
      await new Promise((resolve) => requestAnimationFrame(() => resolve(null)))
      expect(screen.getByRole("listbox")).toHaveAccessibleName()
      expect(warn).not.toHaveBeenCalled()
      await expectNoA11yViolations(container)
      await act(() => checkPattern(screen.getByRole("listbox"), "listbox"))
    })

    it("says what is chosen under the multiple example", () => {
      const Example = examples["listbox-multiple"]
      render(<Example />)
      expect(screen.getByText("Chosen: Mushrooms, Basil")).toBeInTheDocument()
      fireEvent.click(option("Mushrooms"))
      fireEvent.click(option("Basil"))
      expect(screen.getByText("Nothing chosen")).toBeInTheDocument()
    })
  })
})
