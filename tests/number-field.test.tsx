// Number Field's behaviour, one test per line of its list. Sources: the WAI-ARIA APG
// spin button pattern, Base UI's Number Field (1.8) and our own parts. What needs a
// real browser (holding a button, the scrub drag, the joined ring, sizes) is owed to
// e2e/number-field.spec.ts.
import * as React from "react"
import { act, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import NumberFieldDemo from "@/components/examples/number-field-demo"
import NumberFieldEnd from "@/components/examples/number-field-end"
import NumberFieldFormat from "@/components/examples/number-field-format"
import NumberFieldRtl from "@/components/examples/number-field-rtl"
import NumberFieldScrub from "@/components/examples/number-field-scrub"
import NumberFieldSizes from "@/components/examples/number-field-sizes"
import NumberFieldStates from "@/components/examples/number-field-states"
import NumberFieldStep from "@/components/examples/number-field-step"
import { Field, FieldLabel } from "@/components/ui/field"
import {
  NumberField,
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
  NumberFieldScrubArea,
} from "@/components/ui/number-field"
import { expectNoA11yViolations } from "./a11y"
import { settle } from "./patterns/input"

function Quantity({ inputProps = {}, ...props }: React.ComponentProps<typeof NumberField> & { inputProps?: Partial<React.ComponentProps<typeof NumberFieldInput>> }) {
  return (
    <NumberField locale="en-US" {...props}>
      <NumberFieldGroup>
        <NumberFieldDecrement />
        <NumberFieldInput aria-label="Quantity" {...inputProps} />
        <NumberFieldIncrement />
      </NumberFieldGroup>
    </NumberField>
  )
}

const field = () => screen.getByRole("textbox", { name: "Quantity" }) as HTMLInputElement
const decrease = () => screen.getByRole("button", { name: "Decrease" })
const increase = () => screen.getByRole("button", { name: "Increase" })

describe("NumberField", () => {
  describe("keyboard", () => {
    it("steps the value up with Arrow Up and down with Arrow Down, focus staying on the field", async () => {
      const user = userEvent.setup()
      render(<Quantity defaultValue={5} />)
      await user.tab()
      expect(field()).toHaveFocus()
      await user.keyboard("{ArrowUp}")
      expect(field()).toHaveValue("6")
      await user.keyboard("{ArrowDown}{ArrowDown}")
      expect(field()).toHaveValue("4")
      expect(field()).toHaveFocus()
    })

    it("goes to min with Home and to max with End", async () => {
      const user = userEvent.setup()
      render(<Quantity defaultValue={5} min={1} max={8} />)
      await user.tab()
      await user.keyboard("{Home}")
      expect(field()).toHaveValue("1")
      await user.keyboard("{End}")
      expect(field()).toHaveValue("8")
    })

    it("steps by largeStep with Shift and by smallStep with Alt", { tags: ["@enhancement"] }, async () => {
      const user = userEvent.setup()
      render(<Quantity defaultValue={5} />)
      await user.tab()
      await user.keyboard("{Shift>}{ArrowUp}{/Shift}")
      expect(field()).toHaveValue("15")
      await user.keyboard("{Alt>}{ArrowUp}{/Alt}")
      expect(field()).toHaveValue("15.1")
    })

    it("takes typed digits and keeps the text editing keys", async () => {
      const user = userEvent.setup()
      render(<Quantity defaultValue={5} />)
      await user.tab()
      await user.keyboard("{End}")
      await user.clear(field())
      await user.type(field(), "128")
      expect(field()).toHaveValue("128")
      await user.keyboard("{Backspace}")
      expect(field()).toHaveValue("12")
    })

    it("refuses letters", async () => {
      const user = userEvent.setup()
      render(<Quantity defaultValue={5} />)
      await user.clear(field())
      await user.type(field(), "1a2b")
      expect(field()).toHaveValue("12")
    })

    it("stops at min and max with the keys", async () => {
      const user = userEvent.setup()
      render(<Quantity defaultValue={8} min={1} max={8} />)
      await user.tab()
      await user.keyboard("{ArrowUp}")
      expect(field()).toHaveValue("8")
    })

    it("clamps a typed value to the range when the field loses focus", async () => {
      const user = userEvent.setup()
      render(<Quantity defaultValue={5} min={1} max={8} />)
      await user.clear(field())
      await user.type(field(), "40")
      await user.tab()
      expect(field()).toHaveValue("8")
    })
  })

  describe("buttons", () => {
    it("steps the value from the two buttons, named Decrease and Increase", async () => {
      const user = userEvent.setup()
      render(<Quantity defaultValue={5} />)
      await user.click(increase())
      expect(field()).toHaveValue("6")
      await user.click(decrease())
      await user.click(decrease())
      expect(field()).toHaveValue("4")
    })

    it("keeps the buttons out of the Tab order: one Tab reaches the field and the next leaves", async () => {
      const user = userEvent.setup()
      render(
        <>
          <Quantity defaultValue={5} />
          <button type="button">After</button>
        </>,
      )
      expect(decrease()).toHaveAttribute("tabindex", "-1")
      expect(increase()).toHaveAttribute("tabindex", "-1")
      await user.tab()
      expect(field()).toHaveFocus()
      await user.tab()
      expect(screen.getByRole("button", { name: "After" })).toHaveFocus()
    })

    it("dims a button at its end and stops it from stepping", async () => {
      const user = userEvent.setup()
      render(<Quantity defaultValue={7} min={1} max={8} />)
      expect(increase()).not.toHaveAttribute("aria-disabled", "true")
      await user.click(increase())
      expect(field()).toHaveValue("8")
      expect(increase()).toHaveAttribute("aria-disabled", "true")
      await user.click(increase())
      expect(field()).toHaveValue("8")
      expect(decrease()).not.toHaveAttribute("aria-disabled", "true")
    })

    it("points each button at the field it changes", () => {
      render(<Quantity defaultValue={5} />)
      expect(decrease()).toHaveAttribute("aria-controls", field().id)
      expect(increase()).toHaveAttribute("aria-controls", field().id)
    })

    it("takes another name through aria-label", () => {
      render(
        <NumberField defaultValue={1}>
          <NumberFieldGroup>
            <NumberFieldDecrement aria-label="Fewer guests" />
            <NumberFieldInput aria-label="Guests" />
            <NumberFieldIncrement aria-label="More guests" />
          </NumberFieldGroup>
        </NumberField>,
      )
      expect(screen.getByRole("button", { name: "Fewer guests" })).toBeInTheDocument()
      expect(screen.getByRole("button", { name: "More guests" })).toBeInTheDocument()
    })

    it("draws Lucide's minus and plus, hidden from a screen reader, or the children given", () => {
      const { unmount } = render(<Quantity defaultValue={5} />)
      for (const button of [decrease(), increase()]) expect(button.querySelector("svg")).toHaveAttribute("aria-hidden", "true")
      unmount()
      render(
        <NumberField defaultValue={1}>
          <NumberFieldGroup>
            <NumberFieldDecrement>Less</NumberFieldDecrement>
            <NumberFieldInput aria-label="Quantity" />
          </NumberFieldGroup>
        </NumberField>,
      )
      expect(decrease()).toHaveTextContent("Less")
    })
  })

  describe("value", () => {
    it("starts empty, and from defaultValue when given", () => {
      const { unmount } = render(<Quantity />)
      expect(field()).toHaveValue("")
      unmount()
      render(<Quantity defaultValue={12} />)
      expect(field()).toHaveValue("12")
    })

    it("follows value when controlled and reports each change", async () => {
      const user = userEvent.setup()
      const onValueChange = vi.fn()
      function Controlled() {
        const [value, setValue] = React.useState<number | null>(3)
        return (
          <Quantity
            value={value}
            onValueChange={(next) => {
              onValueChange(next)
              setValue(next)
            }}
          />
        )
      }
      render(<Controlled />)
      await user.click(increase())
      expect(onValueChange).toHaveBeenLastCalledWith(4)
      expect(field()).toHaveValue("4")
    })

    it("stays as it is when controlled and the change is not taken", async () => {
      const user = userEvent.setup()
      render(<Quantity value={3} onValueChange={() => {}} />)
      await user.click(increase())
      expect(field()).toHaveValue("3")
    })

    it("moves by step and snaps a typed value to it with snapOnStep", async () => {
      const user = userEvent.setup()
      render(<Quantity defaultValue={10} step={5} snapOnStep />)
      await user.click(increase())
      expect(field()).toHaveValue("15")
      await user.clear(field())
      await user.type(field(), "12")
      await user.click(increase())
      expect(field()).toHaveValue("15")
    })

    it("writes the value as format says, and still holds a plain number", async () => {
      const user = userEvent.setup()
      const onValueChange = vi.fn()
      render(<Quantity defaultValue={49} format={{ style: "currency", currency: "USD" }} onValueChange={onValueChange} />)
      expect(field()).toHaveValue("$49.00")
      await user.click(increase())
      expect(field()).toHaveValue("$50.00")
      expect(onValueChange.mock.calls.at(-1)?.[0]).toBe(50)
    })

    it("submits the plain number under its name", () => {
      const { container } = render(
        <form>
          <Quantity name="guests" defaultValue={1200} />
        </form>,
      )
      expect(field()).toHaveValue("1,200")
      expect(new FormData(container.querySelector("form")!).get("guests")).toBe("1200")
    })
  })

  describe("structure", () => {
    it("is a text field a screen reader calls a number field, named by its label", () => {
      render(
        <Field>
          <FieldLabel>Guests</FieldLabel>
          <NumberField defaultValue={2}>
            <NumberFieldGroup>
              <NumberFieldDecrement />
              <NumberFieldInput />
              <NumberFieldIncrement />
            </NumberFieldGroup>
          </NumberField>
        </Field>,
      )
      const input = screen.getByRole("textbox", { name: "Guests" })
      expect(input).toHaveAttribute("aria-roledescription", "Number field")
      expect(input).toHaveAttribute("inputmode", "numeric")
      expect(input).toHaveAttribute("data-slot", "number-field-input")
    })

    it("joins its parts as a Button Group, with a line between each two", () => {
      const { container } = render(<Quantity defaultValue={5} />)
      const group = container.querySelector("[data-slot=number-field-group]")!
      expect(group).toHaveAttribute("role", "group")
      expect([...group.children].map((part) => part.getAttribute("data-step") ?? part.getAttribute("data-slot"))).toEqual([
        "decrement",
        "button-group-separator",
        "input-group",
        "button-group-separator",
        "increment",
      ])
      for (const line of group.querySelectorAll("[data-slot=button-group-separator]")) expect(line).toHaveAttribute("aria-hidden", "true")
    })

    it("takes its parts in any order", () => {
      const { container } = render(<NumberFieldEnd />)
      const group = container.querySelector("[data-slot=number-field-group]")!
      expect([...group.children].map((part) => part.getAttribute("data-step") ?? part.getAttribute("data-slot"))).toEqual([
        "input-group",
        "button-group-separator",
        "decrement",
        "button-group-separator",
        "increment",
      ])
      expect(screen.getByRole("textbox", { name: "Quantity" })).toHaveClass("text-start")
    })

    it("draws the steppers as soft icon buttons and the field on Input's surface", () => {
      const { container } = render(<Quantity defaultValue={5} />)
      for (const button of [decrease(), increase()]) {
        expect(button).toHaveAttribute("data-variant", "soft")
        expect(button).toHaveAttribute("data-size", "icon")
      }
      expect(container.querySelector("[data-slot=input-group]")).toHaveAttribute("data-size", "default")
      expect(field()).toHaveClass("w-full", "min-w-0", "flex-1", "bg-transparent", "text-center", "tabular-nums", "outline-none")
    })

    it.each([
      ["xs", "icon-xs"],
      ["sm", "icon-sm"],
      ["lg", "icon-lg"],
    ] as const)("size %s sizes the field and both buttons", (size, button) => {
      const { container } = render(<Quantity defaultValue={5} size={size} />)
      expect(container.querySelector("[data-slot=number-field]")).toHaveAttribute("data-size", size)
      expect(container.querySelector("[data-slot=input-group]")).toHaveAttribute("data-size", size)
      expect(decrease()).toHaveAttribute("data-size", button)
      expect(increase()).toHaveAttribute("data-size", button)
    })

    it("is as wide as its container and can shrink", () => {
      const { container } = render(<Quantity defaultValue={5} className="w-40" />)
      expect(container.querySelector("[data-slot=number-field]")).toHaveClass("flex", "w-40", "min-w-0", "flex-col")
      expect(container.querySelector("[data-slot=number-field-group]")).toHaveClass("w-full")
    })

    it("passes className through on every part, string or function", () => {
      const { container } = render(
        <NumberField defaultValue={1} className={(state) => (state.disabled ? "is-disabled" : "is-enabled")}>
          <NumberFieldGroup className="max-w-xs">
            <NumberFieldDecrement className="rounded-full" />
            <NumberFieldInput aria-label="Quantity" className="text-end" />
            <NumberFieldIncrement className={() => "from-a-function"} />
          </NumberFieldGroup>
        </NumberField>,
      )
      expect(container.querySelector("[data-slot=number-field]")).toHaveClass("is-enabled", "flex")
      expect(container.querySelector("[data-slot=number-field-group]")).toHaveClass("max-w-xs", "w-full")
      expect(decrease()).toHaveClass("rounded-full", "shrink-0")
      expect(field()).toHaveClass("text-end", "tabular-nums")
      expect(field()).not.toHaveClass("text-center")
      expect(increase()).toHaveClass("from-a-function", "shrink-0")
    })

    it("hands the input to a ref", () => {
      const ref = React.createRef<HTMLInputElement>()
      render(<Quantity defaultValue={5} inputProps={{ ref }} />)
      expect(ref.current).toBe(field())
    })
  })

  describe("states", () => {
    it("disabled takes no input and dims both buttons", async () => {
      const user = userEvent.setup()
      render(<Quantity defaultValue={5} disabled />)
      expect(field()).toBeDisabled()
      expect(decrease()).toHaveAttribute("aria-disabled", "true")
      expect(increase()).toHaveAttribute("aria-disabled", "true")
      await user.click(increase())
      expect(field()).toHaveValue("5")
    })

    it("read-only keeps the value: no typing, no keys, no buttons", async () => {
      const user = userEvent.setup()
      render(<Quantity defaultValue={5} readOnly />)
      expect(field()).toHaveAttribute("readonly")
      await user.tab()
      expect(field()).toHaveFocus()
      await user.keyboard("{ArrowUp}9")
      await user.click(increase())
      expect(field()).toHaveValue("5")
    })

    it("marks the field invalid inside an invalid Field", () => {
      render(
        <Field invalid>
          <FieldLabel>Quantity</FieldLabel>
          <NumberField defaultValue={12}>
            <NumberFieldGroup>
              <NumberFieldInput />
            </NumberFieldGroup>
          </NumberField>
        </Field>,
      )
      expect(field()).toHaveAttribute("aria-invalid", "true")
    })

    it("carries required to the field", () => {
      render(<Quantity required />)
      expect(field()).toBeRequired()
    })

    it("warns in development when nothing names the field", { tags: ["@enhancement"] }, async () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
      const { unmount } = render(
        <NumberField defaultValue={1}>
          <NumberFieldGroup>
            <NumberFieldInput />
          </NumberFieldGroup>
        </NumberField>,
      )
      await act(settle)
      expect(warn.mock.calls.map((call) => String(call[0])).filter((text) => /NumberFieldInput: it has no name/.test(text))).toHaveLength(1)
      unmount()
      warn.mockClear()
      render(<NumberFieldDemo />)
      render(<Quantity />)
      await act(settle)
      expect(warn.mock.calls.map((call) => String(call[0])).filter((text) => /NumberFieldInput/.test(text))).toHaveLength(0)
      warn.mockRestore()
    })
  })

  describe("scrub area", () => {
    it("wraps the label, which still names the field, and shows a two-way pointer", () => {
      const { container } = render(<NumberFieldScrub />)
      const area = container.querySelector("[data-slot=number-field-scrub-area]")!
      expect(area).toHaveClass("cursor-ew-resize", "select-none")
      expect(area).toHaveTextContent("Opacity")
      expect(screen.getByRole("textbox", { name: "Opacity" })).toHaveValue("80")
    })

    it("takes a className and passes its props", () => {
      const { container } = render(
        <NumberField defaultValue={1}>
          <NumberFieldScrubArea className="mb-1" direction="vertical">
            <span>Size</span>
          </NumberFieldScrubArea>
          <NumberFieldGroup>
            <NumberFieldInput aria-label="Size" />
          </NumberFieldGroup>
        </NumberField>,
      )
      expect(container.querySelector("[data-slot=number-field-scrub-area]")).toHaveClass("mb-1", "cursor-ew-resize")
    })
  })

  describe("examples", () => {
    it("the demo holds 2 guests between 1 and 8, named by its label and described", async () => {
      const user = userEvent.setup()
      render(<NumberFieldDemo />)
      const guests = screen.getByRole("textbox", { name: "Guests" })
      expect(guests).toHaveValue("2")
      expect(guests).toHaveAccessibleDescription("Up to 8 a table.")
      await user.click(screen.getByRole("button", { name: "Decrease" }))
      expect(guests).toHaveValue("1")
      expect(screen.getByRole("button", { name: "Decrease" })).toHaveAttribute("aria-disabled", "true")
    })

    it("the format example writes a price, a percent and a weight", () => {
      render(<NumberFieldFormat />)
      expect(screen.getByRole("textbox", { name: "Price" })).toHaveValue("$49.00")
      expect(screen.getByRole("textbox", { name: "Discount" })).toHaveValue("15%")
      expect(screen.getByRole("textbox", { name: "Weight" })).toHaveValue("2.5 kg")
    })

    it("the step example moves 5 at a time and 25 with Shift", async () => {
      const user = userEvent.setup()
      render(<NumberFieldStep />)
      const seats = screen.getByRole("textbox", { name: "Seats" })
      await user.click(screen.getByRole("button", { name: "Increase" }))
      expect(seats).toHaveValue("15")
      await user.click(seats)
      // snapOnStep lands a large step on the next multiple of 25 counted from min (5).
      await user.keyboard("{Shift>}{ArrowUp}{/Shift}")
      expect(seats).toHaveValue("30")
    })

    it("the sizes example names each of its four fields", () => {
      render(<NumberFieldSizes />)
      for (const size of ["xs", "sm", "default", "lg"]) expect(screen.getByRole("textbox", { name: `Quantity, ${size}` })).toBeInTheDocument()
    })

    it("the states example shows a disabled, a read-only and an invalid field with its message", () => {
      render(<NumberFieldStates />)
      expect(screen.getByRole("textbox", { name: "Seats" })).toBeDisabled()
      expect(screen.getByRole("textbox", { name: "Order number" })).toHaveAttribute("readonly")
      expect(screen.getByRole("textbox", { name: "Order number" })).toHaveValue("4821")
      const guests = screen.getByRole("textbox", { name: "Guests" })
      expect(guests).toHaveAttribute("aria-invalid", "true")
      expect(guests).toHaveAccessibleDescription("A table seats 8 at most.")
    })

    it("the right-to-left example writes Arabic digits and names its buttons in Arabic", () => {
      const { container } = render(<NumberFieldRtl />)
      expect(container.querySelector("[dir=rtl]")).toHaveAttribute("lang", "ar")
      expect(screen.getByRole("textbox", { name: "الضيوف" })).toHaveValue("٢")
      expect(screen.getByRole("button", { name: "إنقاص" })).toBeInTheDocument()
      expect(screen.getByRole("button", { name: "زيادة" })).toBeInTheDocument()
    })
  })

  describe("accessibility checks", () => {
    it("has no axe violations in any example", async () => {
      for (const Example of [NumberFieldDemo, NumberFieldFormat, NumberFieldStep, NumberFieldSizes, NumberFieldEnd, NumberFieldScrub, NumberFieldStates, NumberFieldRtl]) {
        const { container, unmount } = render(<Example />)
        await expectNoA11yViolations(container)
        unmount()
      }
    })

    it("has no axe violations at rest, at an end, disabled and read-only", async () => {
      for (const props of [{ defaultValue: 5 }, { defaultValue: 8, max: 8 }, { defaultValue: 5, disabled: true }, { defaultValue: 5, readOnly: true }]) {
        const { container, unmount } = render(<Quantity {...props} />)
        await expectNoA11yViolations(container)
        unmount()
      }
    })
  })
})
