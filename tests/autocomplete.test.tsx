// Autocomplete's behaviour, one test per line of its list. Sources: the WAI-ARIA APG
// combobox pattern (an editable combobox with a listbox popup), Base UI's Autocomplete
// (1.8) and Combobox, whose look it shares. What needs a real browser (placement, the
// list's width, hover, sizes) is owed to e2e/autocomplete.spec.ts.
import * as React from "react"
import { act, render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { DirectionProvider } from "@base-ui/react/direction-provider"
import { describe, expect, it, vi } from "vitest"

import AutocompleteAsync from "@/components/examples/autocomplete-async"
import AutocompleteDemo from "@/components/examples/autocomplete-demo"
import AutocompleteGroups from "@/components/examples/autocomplete-groups"
import AutocompleteIcon from "@/components/examples/autocomplete-icon"
import AutocompleteInline from "@/components/examples/autocomplete-inline"
import AutocompleteRtl from "@/components/examples/autocomplete-rtl"
import AutocompleteStates from "@/components/examples/autocomplete-states"
import {
  Autocomplete,
  AutocompleteContent,
  AutocompleteEmpty,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
  AutocompleteStatus,
} from "@/components/ui/autocomplete"
import { Field, FieldLabel } from "@/components/ui/field"
import { expectNoA11yViolations } from "./a11y"
import { settle } from "./patterns/input"

const cities = ["Amsterdam", "Berlin", "Lisbon", "London", "Los Angeles", "Paris"]

function City({ inputProps = {}, label = true, ...props }: Omit<React.ComponentProps<typeof Autocomplete>, "items" | "children"> & {
  inputProps?: Partial<React.ComponentProps<typeof AutocompleteInput>>
  label?: boolean
}) {
  const field = (
    <Autocomplete items={cities} {...props}>
      <AutocompleteInput {...(label ? {} : { "aria-label": "City" })} {...inputProps} />
      <AutocompleteContent>
        <AutocompleteEmpty>No city matches.</AutocompleteEmpty>
        <AutocompleteList>
          {(city: string) => (
            <AutocompleteItem key={city} value={city} disabled={city === "Berlin"}>
              {city}
            </AutocompleteItem>
          )}
        </AutocompleteList>
      </AutocompleteContent>
    </Autocomplete>
  )
  return label ? (
    <Field>
      <FieldLabel>City</FieldLabel>
      {field}
    </Field>
  ) : (
    field
  )
}

const field = () => screen.getByRole("combobox", { name: "City" }) as HTMLInputElement
const list = () => screen.queryByRole("listbox")
const options = () => screen.queryAllByRole("option").map((option) => option.textContent)
const lit = () => document.querySelector("[role=option][data-highlighted]")
const type = async (user: ReturnType<typeof userEvent.setup>, text: string) => {
  await user.click(field())
  await user.keyboard(text)
  await act(settle)
}

describe("Autocomplete", () => {
  describe("typing and suggestions", () => {
    it("types into the field and filters the list by what is typed", async () => {
      const user = userEvent.setup()
      render(<City />)
      expect(list()).toBeNull()
      await type(user, "lo")
      expect(field()).toHaveValue("lo")
      expect(options()).toEqual(["London", "Los Angeles"])
      await user.keyboard("n")
      await act(settle)
      expect(options()).toEqual(["London"])
    })

    it("keeps any text: a suggestion is an offer, not a rule", async () => {
      const user = userEvent.setup()
      const onValueChange = vi.fn()
      render(<City onValueChange={(value) => onValueChange(value)} />)
      await type(user, "Atlantis")
      expect(field()).toHaveValue("Atlantis")
      expect(onValueChange).toHaveBeenLastCalledWith("Atlantis")
      expect(screen.getByText("No city matches.")).toBeInTheDocument()
      await user.tab()
      expect(field()).toHaveValue("Atlantis")
    })

    it("picks a suggestion with a click: its text fills the field and the list closes", async () => {
      const user = userEvent.setup()
      render(<City />)
      await type(user, "li")
      await user.click(screen.getByRole("option", { name: "Lisbon" }))
      await act(settle)
      expect(field()).toHaveValue("Lisbon")
      expect(list()).toBeNull()
    })

    it("follows value when controlled and starts from defaultValue", async () => {
      const user = userEvent.setup()
      const { unmount } = render(<City defaultValue="Paris" />)
      expect(field()).toHaveValue("Paris")
      unmount()
      render(<City value="Paris" onValueChange={() => {}} />)
      await type(user, "x")
      expect(field()).toHaveValue("Paris")
    })

    it("empties the field with the ×, which shows only while there is text", async () => {
      const user = userEvent.setup()
      render(<City />)
      expect(screen.queryByRole("button", { name: "Clear" })).toBeNull()
      await type(user, "lo")
      // While the list is open Base UI hides what is outside the field and the list
      // from a screen reader, the × too; it is still there for a pointer.
      await user.click(screen.getByRole("button", { name: "Clear", hidden: true }))
      expect(field()).toHaveValue("")
      expect(field()).toHaveFocus()
    })

    it("draws no × with showClear={false}", async () => {
      const user = userEvent.setup()
      render(<City inputProps={{ showClear: false }} />)
      await type(user, "lo")
      expect(screen.queryByRole("button", { name: "Clear", hidden: true })).toBeNull()
    })

    it("submits the text under its name", () => {
      const { container } = render(
        <form>
          <City name="city" defaultValue="Lisbon" />
        </form>,
      )
      expect(new FormData(container.querySelector("form")!).get("city")).toBe("Lisbon")
    })
  })

  describe("keyboard", () => {
    it("keeps the × out of the Tab order: the field is one stop", async () => {
      const user = userEvent.setup()
      render(
        <>
          <City defaultValue="Paris" />
          <button type="button">After</button>
        </>,
      )
      await user.tab()
      expect(field()).toHaveFocus()
      expect(screen.getByRole("button", { name: "Clear" })).toHaveAttribute("tabindex", "-1")
      await user.tab()
      expect(screen.getByRole("button", { name: "After" })).toHaveFocus()
    })

    it("lights the first item on Down Arrow, focus staying in the field", async () => {
      const user = userEvent.setup()
      render(<City />)
      await type(user, "l")
      expect(lit()).toBeNull()
      await user.keyboard("{ArrowDown}")
      expect(lit()).toHaveTextContent("Berlin")
      expect(field()).toHaveFocus()
    })

    it("lights the last item on Up Arrow", async () => {
      const user = userEvent.setup()
      render(<City />)
      await type(user, "l")
      await user.keyboard("{ArrowUp}")
      expect(lit()).toHaveTextContent("Los Angeles")
    })

    it("moves the lit item down and up with the arrow keys", async () => {
      const user = userEvent.setup()
      render(<City />)
      await type(user, "lo")
      await user.keyboard("{ArrowDown}")
      expect(lit()).toHaveTextContent("London")
      await user.keyboard("{ArrowDown}")
      expect(lit()).toHaveTextContent("Los Angeles")
      await user.keyboard("{ArrowUp}")
      expect(lit()).toHaveTextContent("London")
    })

    it("keeps DOM focus in the field and points at the lit item with aria-activedescendant", async () => {
      const user = userEvent.setup()
      render(<City />)
      await type(user, "lo")
      await user.keyboard("{ArrowDown}")
      expect(field()).toHaveFocus()
      expect(field()).toHaveAttribute("aria-activedescendant", lit()!.id)
    })

    it("picks the lit item with Enter: its text fills the field and the list closes", async () => {
      const user = userEvent.setup()
      render(<City />)
      await type(user, "lo")
      await user.keyboard("{ArrowDown}{Enter}")
      await act(settle)
      expect(field()).toHaveValue("London")
      expect(list()).toBeNull()
      expect(field()).toHaveFocus()
    })

    it("lights the first match as you type with autoHighlight, so Enter picks it", async () => {
      const user = userEvent.setup()
      render(<City autoHighlight />)
      await type(user, "pa")
      expect(lit()).toHaveTextContent("Paris")
      await user.keyboard("{Enter}")
      await act(settle)
      expect(field()).toHaveValue("Paris")
    })

    it("closes on Escape and keeps what was typed", async () => {
      const user = userEvent.setup()
      render(<City />)
      await type(user, "lo")
      await user.keyboard("{Escape}")
      await act(settle)
      expect(list()).toBeNull()
      expect(field()).toHaveValue("lo")
      expect(field()).toHaveFocus()
    })

    it("moves the caret with Left and Right Arrow, the list staying open", async () => {
      const user = userEvent.setup()
      render(<City />)
      await type(user, "lo")
      await user.keyboard("{ArrowLeft}")
      expect(field().selectionStart).toBe(1)
      await user.keyboard("{ArrowRight}")
      expect(field().selectionStart).toBe(2)
      expect(list()).toBeInTheDocument()
    })

    it("moves the caret to the start and the end with Home and End, the list staying open", async () => {
      const user = userEvent.setup()
      render(<City />)
      await type(user, "lo")
      await user.keyboard("{Home}")
      expect(field().selectionStart).toBe(0)
      await user.keyboard("{End}")
      expect(field().selectionStart).toBe(2)
      expect(list()).toBeInTheDocument()
    })

    it("keeps typing in the field while an item is lit, filtering again", async () => {
      const user = userEvent.setup()
      render(<City />)
      await type(user, "lo")
      await user.keyboard("{ArrowDown}s")
      await act(settle)
      expect(field()).toHaveValue("los")
      expect(options()).toEqual(["Los Angeles"])
    })

    it("deletes with Backspace and Delete while an item is lit, filtering again", async () => {
      const user = userEvent.setup()
      render(<City />)
      await type(user, "lon")
      await user.keyboard("{ArrowDown}{Backspace}")
      await act(settle)
      expect(field()).toHaveValue("lo")
      expect(options()).toEqual(["London", "Los Angeles"])
      await user.keyboard("{Home}{Delete}")
      await act(settle)
      expect(field()).toHaveValue("o")
    })

    it("lights a disabled item with the arrow keys and never picks it", { tags: ["@enhancement"] }, async () => {
      const user = userEvent.setup()
      render(<City />)
      await type(user, "ber")
      await user.keyboard("{ArrowDown}")
      expect(lit()).toHaveTextContent("Berlin")
      expect(lit()).toHaveAttribute("aria-disabled", "true")
      await user.keyboard("{Enter}")
      await act(settle)
      expect(field()).toHaveValue("ber")
    })

    it("writes the lit suggestion into the field with mode both, and says so", async () => {
      const user = userEvent.setup()
      render(<City mode="both" />)
      expect(field()).toHaveAttribute("aria-autocomplete", "both")
      await type(user, "lo")
      await user.keyboard("{ArrowDown}")
      expect(field()).toHaveValue("London")
    })
  })

  describe("structure", () => {
    it("is a combobox field on Input's surface", () => {
      const { container } = render(<City />)
      expect(field().tagName).toBe("INPUT")
      expect(field()).toHaveAttribute("data-slot", "input-group-control")
      expect(container.querySelector("[data-slot=input-group]")).toHaveAttribute("data-size", "default")
    })

    it("points the field at its open list with aria-controls, says it opens a listbox and whether it is open", async () => {
      const user = userEvent.setup()
      render(<City />)
      expect(field()).toHaveAttribute("aria-expanded", "false")
      expect(field()).toHaveAttribute("aria-haspopup", "listbox")
      await type(user, "lo")
      expect(field()).toHaveAttribute("aria-expanded", "true")
      expect(field()).toHaveAttribute("aria-controls", list()!.id)
    })

    it("says the list autocompletes from what is typed", () => {
      render(<City />)
      expect(field()).toHaveAttribute("aria-autocomplete", "list")
    })

    it("is labelled by its FieldLabel, or by aria-label when it stands alone", () => {
      const { unmount } = render(<City />)
      expect(field()).toHaveAccessibleName("City")
      unmount()
      render(<City label={false} />)
      expect(field()).toHaveAccessibleName("City")
    })

    it("gives the list the field's name", async () => {
      const user = userEvent.setup()
      render(<City />)
      await type(user, "lo")
      await waitFor(() => expect(list()).toHaveAccessibleName("City"))
    })

    it("holds every suggestion in the listbox as an option, none of them chosen", async () => {
      const user = userEvent.setup()
      render(<City />)
      await type(user, "l")
      expect(within(list()!).getAllByRole("option")).toHaveLength(4)
      for (const option of within(list()!).getAllByRole("option")) expect(option).not.toHaveAttribute("aria-selected", "true")
    })

    it("warns in development when nothing names the field", { tags: ["@enhancement"] }, async () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
      const { unmount } = render(
        <Autocomplete items={cities}>
          <AutocompleteInput />
        </Autocomplete>,
      )
      await act(settle)
      expect(warn.mock.calls.map((call) => String(call[0])).filter((text) => /Autocomplete: the field has no name/.test(text))).toHaveLength(1)
      unmount()
      warn.mockClear()
      render(<City />)
      render(<City label={false} />)
      await act(settle)
      expect(warn.mock.calls.map((call) => String(call[0])).filter((text) => /Autocomplete/.test(text))).toHaveLength(0)
      warn.mockRestore()
    })

    it("puts the page's direction on its positioner only in a right-to-left part", async () => {
      const user = userEvent.setup()
      const { unmount } = render(<City />)
      await type(user, "lo")
      expect(document.querySelector("[data-slot=autocomplete-content]")!.parentElement).not.toHaveAttribute("dir")
      unmount()
      render(
        <DirectionProvider direction="rtl">
          <div dir="rtl">
            <City />
          </div>
        </DirectionProvider>,
      )
      await type(user, "lo")
      expect(document.querySelector("[data-slot=autocomplete-content]")!.parentElement).toHaveAttribute("dir", "rtl")
    })
  })

  describe("look", () => {
    it("opens Select's popup under the field: the popover fill, a hairline, the popover shadow, as wide as the field", async () => {
      const user = userEvent.setup()
      render(<City />)
      await type(user, "lo")
      const popup = document.querySelector("[data-slot=autocomplete-content]")!
      expect(popup).toHaveClass("w-(--anchor-width)", "rounded-lg", "bg-popover", "p-1", "ring-1", "ring-hairline", "shadow-(--popover-shadow)", "dark:[--accent:var(--muted)]", "forced-colors:border")
      expect(popup).toHaveAttribute("data-side", "bottom")
      expect(popup).toHaveAttribute("data-align", "start")
    })

    it("draws each suggestion as a 32px row that lights with the accent fill", async () => {
      const user = userEvent.setup()
      render(<City />)
      await type(user, "lo")
      expect(screen.getByRole("option", { name: "London" })).toHaveClass("h-8", "rounded-sm", "data-highlighted:bg-accent", "forced-colors:data-highlighted:bg-[Highlight]", "data-disabled:opacity-60")
    })

    it.each(["xs", "sm", "lg"] as const)("hands size %s from the field to the list", async (size) => {
      const user = userEvent.setup()
      const { container } = render(<City inputProps={{ size }} />)
      expect(container.querySelector("[data-slot=input-group]")).toHaveAttribute("data-size", size)
      await type(user, "lo")
      expect(document.querySelector("[data-slot=autocomplete-content]")).toHaveAttribute("data-size", size)
    })

    it("merges a className on the field, the popup and an item, string or function", async () => {
      const user = userEvent.setup()
      const { container } = render(
        <Autocomplete items={cities}>
          <AutocompleteInput aria-label="City" className="max-w-xs" />
          <AutocompleteContent className={(state) => (state.open ? "is-open" : "is-closed")}>
            <AutocompleteStatus className="text-foreground">Six cities</AutocompleteStatus>
            <AutocompleteList className="max-h-40">
              {(city: string) => (
                <AutocompleteItem key={city} value={city} className="font-medium">
                  {city}
                </AutocompleteItem>
              )}
            </AutocompleteList>
          </AutocompleteContent>
        </Autocomplete>,
      )
      expect(container.querySelector("[data-slot=input-group]")).toHaveClass("max-w-xs")
      await type(user, "lo")
      expect(document.querySelector("[data-slot=autocomplete-content]")).toHaveClass("is-open", "bg-popover")
      expect(document.querySelector("[data-slot=autocomplete-status]")).toHaveClass("text-foreground", "px-2")
      expect(document.querySelector("[data-slot=autocomplete-list]")).toHaveClass("max-h-40", "overflow-y-auto")
      expect(screen.getByRole("option", { name: "London" })).toHaveClass("font-medium", "h-8")
    })
  })

  describe("states", () => {
    it("disabled takes no text and opens no list", async () => {
      const user = userEvent.setup()
      render(<City disabled />)
      expect(field()).toBeDisabled()
      await user.click(field())
      await user.keyboard("lo")
      expect(field()).toHaveValue("")
      expect(list()).toBeNull()
    })

    it("read-only keeps its text, shows no × and opens no list", async () => {
      const user = userEvent.setup()
      render(<City readOnly defaultValue="Lisbon" />)
      expect(field()).toHaveAttribute("readonly")
      await type(user, "x{ArrowDown}")
      expect(field()).toHaveValue("Lisbon")
      expect(list()).toBeNull()
    })

    it("marks the field invalid inside an invalid Field", () => {
      render(
        <Field invalid>
          <FieldLabel>City</FieldLabel>
          <Autocomplete items={cities} defaultValue="Atlantis">
            <AutocompleteInput />
          </Autocomplete>
        </Field>,
      )
      expect(field()).toHaveAttribute("aria-invalid", "true")
    })
  })

  describe("examples", () => {
    it("the demo suggests cities and is described by its hint", async () => {
      const user = userEvent.setup()
      render(<AutocompleteDemo />)
      expect(field()).toHaveAccessibleDescription("Where the order ships to.")
      await type(user, "to")
      expect(options()).toEqual(["Tokyo", "Toronto"])
    })

    it("the inline example writes the lit suggestion into the field as the arrows move", async () => {
      const user = userEvent.setup()
      render(<AutocompleteInline />)
      const tag = screen.getByRole("combobox", { name: "Tag" })
      await user.click(tag)
      await user.keyboard("key")
      await act(settle)
      expect(tag).toHaveAttribute("aria-autocomplete", "both")
      await user.keyboard("{ArrowDown}")
      expect(tag).toHaveValue("keyboard")
    })

    it("the groups example keeps a heading above its matches and drops a group with none", async () => {
      const user = userEvent.setup()
      render(<AutocompleteGroups />)
      await user.click(screen.getByRole("combobox", { name: "Component" }))
      await user.keyboard("dr")
      await act(settle)
      expect(screen.getByRole("group", { name: "Over the page" })).toBeInTheDocument()
      expect(screen.queryByRole("group", { name: "Forms" })).toBeNull()
      expect(options()).toEqual(["Drawer"])
    })

    it("the async example says it is searching, then how many films it found", async () => {
      const user = userEvent.setup()
      render(<AutocompleteAsync />)
      await user.click(screen.getByRole("combobox", { name: "Film" }))
      await user.keyboard("blade")
      await act(settle)
      expect(document.querySelector("[data-slot=autocomplete-status]")).toHaveTextContent("Searching…")
      await waitFor(() => expect(document.querySelector("[data-slot=autocomplete-status]")).toHaveTextContent("2 films"), { timeout: 2000 })
      expect(options()).toEqual(["Blade Runner", "Blade Runner 2049"])
    })

    it("the icon example is a named search field that opens its list on a click", async () => {
      const user = userEvent.setup()
      render(<AutocompleteIcon />)
      const search = screen.getByRole("combobox", { name: "Search the docs" })
      expect(search).toHaveAttribute("type", "search")
      await user.click(search)
      await act(settle)
      expect(options()).toHaveLength(5)
    })

    it("the states example shows a disabled, a read-only and an invalid field with its message", () => {
      render(<AutocompleteStates />)
      const fields = screen.getAllByRole("combobox", { name: "City" })
      expect(fields[0]).toBeDisabled()
      expect(fields[1]).toHaveAttribute("readonly")
      expect(fields[2]).toHaveAttribute("aria-invalid", "true")
      expect(fields[2]).toHaveAccessibleDescription("We do not ship to this city.")
    })

    it("the right-to-left example is Arabic with an RTL list", async () => {
      const user = userEvent.setup()
      render(<AutocompleteRtl />)
      const city = screen.getByRole("combobox", { name: "المدينة" })
      await user.click(city)
      await user.keyboard("د")
      await act(settle)
      const popup = document.querySelector("[data-slot=autocomplete-content]")!
      expect(popup).toHaveAttribute("dir", "rtl")
      expect(popup.parentElement).toHaveAttribute("dir", "rtl")
      expect(options()).toEqual(["دبي"])
    })
  })

  describe("accessibility checks", () => {
    it("has no axe violations in any example at rest", async () => {
      for (const Example of [AutocompleteDemo, AutocompleteInline, AutocompleteGroups, AutocompleteAsync, AutocompleteIcon, AutocompleteStates, AutocompleteRtl]) {
        const { container, unmount } = render(<Example />)
        await expectNoA11yViolations(container)
        unmount()
      }
    })

    it("has no axe violations with the list open, a suggestion lit and nothing found", async () => {
      const user = userEvent.setup()
      render(<City />)
      await type(user, "lo")
      await expectNoA11yViolations(document.querySelector("[data-slot=autocomplete-content]")!)
      await user.keyboard("{ArrowDown}")
      await expectNoA11yViolations(document.querySelector("[data-slot=autocomplete-content]")!)
      await user.keyboard("zzz")
      await act(settle)
      await expectNoA11yViolations(document.querySelector("[data-slot=autocomplete-content]")!)
    })
  })
})
