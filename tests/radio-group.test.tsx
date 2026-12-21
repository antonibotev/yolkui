import * as React from "react"
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { Field, FieldError, FieldItem, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { DirectionProvider } from "@base-ui/react/direction-provider"
import RadioGroupReadOnly from "@/components/examples/radio-group-read-only"
import RadioGroupDemo from "@/components/examples/radio-group-demo"
import RadioGroupDescriptions from "@/components/examples/radio-group-descriptions"
import RadioGroupDisabled from "@/components/examples/radio-group-disabled"
import RadioGroupHorizontal from "@/components/examples/radio-group-horizontal"
import RadioGroupInvalid from "@/components/examples/radio-group-invalid"
import { expectNoA11yViolations } from "./a11y"

describe("RadioGroup", () => {
  it("is one radiogroup named by its legend, each radio named by its label", () => {
    render(<RadioGroupDemo />)
    const group = screen.getByRole("radiogroup", { name: "Delivery" })
    // The fieldset renders the radio group itself: no group around a radiogroup.
    expect(screen.queryByRole("group")).toBeNull()
    expect(group).toHaveAttribute("data-orientation", "vertical")
    expect(screen.getByRole("radio", { name: "Standard" })).toHaveAttribute("aria-checked", "true")
    expect(screen.getByRole("radio", { name: "Express" })).toHaveAttribute("aria-checked", "false")
  })

  it("picks on a click, on a label and with the arrow keys", async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(
      <Field>
        <RadioGroup defaultValue="standard" onValueChange={onValueChange}>
          <FieldLegend>Delivery</FieldLegend>
          {["standard", "express", "overnight"].map((value) => (
            <FieldItem key={value}>
              <FieldLabel>
                <RadioGroupItem value={value} />
                {value}
              </FieldLabel>
            </FieldItem>
          ))}
        </RadioGroup>
      </Field>,
    )
    await user.click(screen.getByRole("radio", { name: "express" }))
    expect(onValueChange).toHaveBeenLastCalledWith("express", expect.anything())
    await user.click(screen.getByText("overnight"))
    expect(screen.getByRole("radio", { name: "overnight" })).toHaveAttribute("aria-checked", "true")
    await user.keyboard("{ArrowDown}")
    expect(screen.getByRole("radio", { name: "standard" })).toHaveAttribute("aria-checked", "true")
    expect(screen.getByRole("radio", { name: "standard" })).toHaveFocus()
  })

  it("a description is read after its label", () => {
    render(<RadioGroupDescriptions />)
    expect(screen.getByRole("radio", { name: "Pro" })).toHaveAccessibleDescription("Unlimited projects and up to ten seats, billed monthly.")
  })

  it("submits the chosen value under the group's name", async () => {
    const user = userEvent.setup()
    const { container } = render(
      <form>
        <RadioGroupDemo />
      </form>,
    )
    const form = container.querySelector("form")!
    expect(new FormData(form).get("delivery")).toBe("standard")
    await user.click(screen.getByRole("radio", { name: "Express" }))
    expect(new FormData(form).get("delivery")).toBe("express")
  })

  it("a read-only group never changes and is submitted, without the disabled look", async () => {
    const user = userEvent.setup()
    const { container } = render(
      <form>
        <RadioGroup name="plan" defaultValue="pro" readOnly aria-label="Plan">
          <FieldItem>
            <FieldLabel>
              <RadioGroupItem value="hobby" />
              Hobby
            </FieldLabel>
          </FieldItem>
          <FieldItem>
            <FieldLabel>
              <RadioGroupItem value="pro" />
              Pro
            </FieldLabel>
          </FieldItem>
        </RadioGroup>
      </form>,
    )
    const hobby = screen.getByRole("radio", { name: "Hobby" })
    await user.click(hobby)
    await user.click(screen.getByText("Hobby"))
    expect(screen.getByRole("radio", { name: "Pro" })).toHaveAttribute("aria-checked", "true")
    expect(new FormData(container.querySelector("form")!).get("plan")).toBe("pro")
    expect(hobby).toHaveAttribute("data-readonly")
    expect(hobby).not.toHaveAttribute("data-disabled")
  })

  it("horizontal exposes its orientation", () => {
    render(<RadioGroupHorizontal />)
    const group = screen.getByRole("radiogroup", { name: "Density" })
    expect(group).toHaveAttribute("data-orientation", "horizontal")
    expect(group).toHaveAttribute("aria-orientation", "horizontal")
  })

  it("an invalid Field makes every radio invalid", () => {
    render(<RadioGroupInvalid />)
    const group = screen.getByRole("radiogroup", { name: "Contact me by" })
    expect(group).toHaveAttribute("data-invalid")
    for (const radio of screen.getAllByRole("radio")) expect(radio).toHaveAttribute("aria-invalid", "true")
    expect(screen.getByText("Choose how we should reach you.")).toBeInTheDocument()
  })

  it("the error is read once, on each radio, not again on the group", () => {
    render(<RadioGroupInvalid />)
    const group = screen.getByRole("radiogroup", { name: "Contact me by" })
    expect(group).not.toHaveAttribute("aria-describedby")
    for (const radio of screen.getAllByRole("radio")) expect(radio).toHaveAccessibleDescription("Choose how we should reach you.")
  })

  it("the group keeps an aria-describedby passed to it", () => {
    render(
      <div>
        <p id="hint">Pick one.</p>
        <RadioGroup aria-label="Plan" aria-describedby="hint">
          <RadioGroupItem value="a" aria-label="A" />
        </RadioGroup>
      </div>,
    )
    expect(screen.getByRole("radiogroup")).toHaveAccessibleDescription("Pick one.")
  })

  it("a disabled item is reached by the arrow keys but never selected", { tags: ["@enhancement"] }, async () => {
    const user = userEvent.setup()
    render(<RadioGroupDisabled />)
    const eu = screen.getByRole("radio", { name: "Europe (Frankfurt)" })
    const us = screen.getByRole("radio", { name: "United States (Virginia)" })
    const asia = screen.getByRole("radio", { name: "Asia (Tokyo)" })
    expect(asia).toHaveAttribute("aria-disabled", "true")
    eu.focus()
    await user.keyboard("{ArrowDown}")
    expect(us).toHaveFocus()
    expect(us).toHaveAttribute("aria-checked", "true")
    await user.keyboard("{ArrowDown}")
    expect(asia).toHaveFocus()
    expect(asia).toHaveAttribute("aria-checked", "false")
    expect(us).toHaveAttribute("aria-checked", "true")
    // Off the disabled item, the next one is focused and selected, looping.
    await user.keyboard("{ArrowDown}")
    expect(eu).toHaveFocus()
    expect(eu).toHaveAttribute("aria-checked", "true")
    await user.keyboard("{ArrowUp}")
    expect(asia).toHaveFocus()
    await user.click(asia)
    await user.click(screen.getByText("Asia (Tokyo)"))
    expect(asia).toHaveAttribute("aria-checked", "false")
  })

  it("a disabled group disables every item", { tags: ["@enhancement"] }, () => {
    render(
      <Field>
        <RadioGroup disabled defaultValue="a">
          <FieldLegend>Letters</FieldLegend>
          <FieldItem>
            <FieldLabel>
              <RadioGroupItem value="a" />A
            </FieldLabel>
          </FieldItem>
        </RadioGroup>
      </Field>,
    )
    expect(screen.getByRole("radiogroup")).toHaveAttribute("aria-disabled", "true")
    expect(screen.getByRole("radio")).toHaveAttribute("data-disabled")
  })

  it("FieldSet is a native fieldset named by its legend", () => {
    render(
      <FieldSet>
        <FieldLegend>Shipping address</FieldLegend>
      </FieldSet>,
    )
    expect(screen.getByRole("group", { name: "Shipping address" }).tagName).toBe("FIELDSET")
  })

  it("warns in development when nothing names a radio", { tags: ["@enhancement"] }, async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    render(
      <RadioGroup aria-label="Letters">
        <RadioGroupItem value="a" />
      </RadioGroup>,
    )
    await waitFor(() => expect(warn).toHaveBeenCalledWith(expect.stringContaining("YolkUI RadioGroupItem: it has no name"), expect.anything()))
    warn.mockRestore()
  })

  it("stays quiet when every radio is labelled", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    render(
      <div>
        <RadioGroupDemo />
        <RadioGroupDescriptions />
        <RadioGroupDisabled />
        <RadioGroup aria-label="Size">
          <RadioGroupItem value="s" aria-label="Small" />
        </RadioGroup>
      </div>,
    )
    await new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve, 0)))
    expect(warn).not.toHaveBeenCalledWith(expect.stringContaining("YolkUI RadioGroupItem"), expect.anything())
    warn.mockRestore()
  })

  it("still hands the caller's ref the radio", () => {
    const ref = React.createRef<HTMLElement>()
    render(
      <RadioGroup aria-label="Size">
        <RadioGroupItem ref={ref as React.Ref<HTMLButtonElement>} value="s" aria-label="Small" />
      </RadioGroup>,
    )
    expect(ref.current).toBe(screen.getByRole("radio"))
  })

  it("has no accessibility violations", async () => {
    const { container } = render(
      <div>
        <RadioGroupDemo />
        <RadioGroupDescriptions />
        <RadioGroupHorizontal />
        <RadioGroupInvalid />
        <RadioGroupDisabled />
        <RadioGroupReadOnly />
      </div>,
    )
    await expectNoA11yViolations(container)
  })
})

describe("FieldError beside a radio group", () => {
  it("is shown in an invalid Field", () => {
    render(
      <Field invalid>
        <RadioGroup aria-label="Plan">
          <FieldItem>
            <FieldLabel>
              <RadioGroupItem value="a" />A
            </FieldLabel>
          </FieldItem>
        </RadioGroup>
        <FieldError match>Pick a plan.</FieldError>
      </Field>,
    )
    expect(screen.getByText("Pick a plan.")).toBeVisible()
  })
})

/** Three options, none chosen unless defaultValue says so, between two buttons. */
function Shipping(props: React.ComponentProps<typeof RadioGroup>) {
  return (
    <>
      <button type="button">Before</button>
      <Field>
        <RadioGroup {...props}>
          <FieldLegend>Shipping</FieldLegend>
          {["Standard", "Express", "Overnight"].map((label) => (
            <FieldItem key={label}>
              <FieldLabel>
                <RadioGroupItem value={label.toLowerCase()} />
                {label}
              </FieldLabel>
            </FieldItem>
          ))}
        </RadioGroup>
      </Field>
      <button type="button">After</button>
    </>
  )
}

const radio = (name: string) => screen.getByRole("radio", { name })

describe("RadioGroup, the keyboard of the WAI-ARIA pattern", () => {
  it("is one Tab stop: Tab enters on the checked radio and leaves the group, Shift+Tab comes back to it", async () => {
    const user = userEvent.setup()
    render(<Shipping defaultValue="express" />)
    await user.tab()
    await user.tab()
    expect(radio("Express")).toHaveFocus()
    await user.tab()
    expect(screen.getByRole("button", { name: "After" })).toHaveFocus()
    await user.tab({ shift: true })
    expect(radio("Express")).toHaveFocus()
  })

  it("enters on the first radio when none is checked, from either side", async () => {
    const user = userEvent.setup()
    render(<Shipping />)
    await user.tab()
    await user.tab()
    expect(radio("Standard")).toHaveFocus()
    expect(radio("Standard")).toHaveAttribute("aria-checked", "false")
    await user.tab()
    await user.tab({ shift: true })
    expect(radio("Standard")).toHaveFocus()
  })

  it("checks the focused radio with Space when none is checked", async () => {
    const user = userEvent.setup()
    render(<Shipping />)
    await user.tab()
    await user.tab()
    await user.keyboard(" ")
    expect(radio("Standard")).toHaveAttribute("aria-checked", "true")
  })

  it("Down and Right Arrow move to the next radio and check it, from the last to the first", async () => {
    const user = userEvent.setup()
    render(<Shipping defaultValue="standard" />)
    radio("Standard").focus()
    await user.keyboard("{ArrowRight}")
    expect(radio("Express")).toHaveFocus()
    expect(radio("Express")).toHaveAttribute("aria-checked", "true")
    expect(radio("Standard")).toHaveAttribute("aria-checked", "false")
    await user.keyboard("{ArrowDown}")
    expect(radio("Overnight")).toHaveAttribute("aria-checked", "true")
    await user.keyboard("{ArrowDown}")
    expect(radio("Standard")).toHaveFocus()
    expect(radio("Standard")).toHaveAttribute("aria-checked", "true")
  })

  it("Up and Left Arrow move to the previous radio and check it, from the first to the last", async () => {
    const user = userEvent.setup()
    render(<Shipping defaultValue="standard" />)
    radio("Standard").focus()
    await user.keyboard("{ArrowUp}")
    expect(radio("Overnight")).toHaveFocus()
    expect(radio("Overnight")).toHaveAttribute("aria-checked", "true")
    await user.keyboard("{ArrowLeft}")
    expect(radio("Express")).toHaveFocus()
    expect(radio("Express")).toHaveAttribute("aria-checked", "true")
  })

  it("in RTL, Left Arrow moves to the next radio and Right Arrow to the previous", async () => {
    const user = userEvent.setup()
    render(
      <DirectionProvider direction="rtl">
        <div dir="rtl">
          <Shipping defaultValue="standard" />
        </div>
      </DirectionProvider>,
    )
    radio("Standard").focus()
    await user.keyboard("{ArrowLeft}")
    expect(radio("Express")).toHaveAttribute("aria-checked", "true")
    await user.keyboard("{ArrowRight}")
    expect(radio("Standard")).toHaveAttribute("aria-checked", "true")
  })

  it("in RTL, the arrows across a disabled radio follow the reading direction too", { tags: ["@enhancement"] }, async () => {
    const user = userEvent.setup()
    render(
      <DirectionProvider direction="rtl">
        <div dir="rtl">
          <RadioGroupDisabled />
        </div>
      </DirectionProvider>,
    )
    radio("United States (Virginia)").focus()
    await user.keyboard("{ArrowLeft}")
    expect(radio("Asia (Tokyo)")).toHaveFocus()
    expect(radio("Asia (Tokyo)")).toHaveAttribute("aria-checked", "false")
    await user.keyboard("{ArrowLeft}")
    expect(radio("Europe (Frankfurt)")).toHaveFocus()
    expect(radio("Europe (Frankfurt)")).toHaveAttribute("aria-checked", "true")
  })
})

describe("RadioGroup, roles and states", () => {
  it("says aria-checked true on the checked radio and false on the others", () => {
    render(<Shipping defaultValue="express" />)
    expect(screen.getAllByRole("radio").map((item) => item.getAttribute("aria-checked"))).toEqual(["false", "true", "false"])
  })

  it("takes a group's name from aria-label, and a radio's from aria-label", () => {
    render(
      <RadioGroup aria-label="Size">
        <RadioGroupItem value="s" aria-label="Small" />
      </RadioGroup>,
    )
    expect(screen.getByRole("radiogroup", { name: "Size" })).toBeInTheDocument()
    expect(radio("Small")).toBeInTheDocument()
  })

  it("names the group by its legend through aria-labelledby", () => {
    render(<RadioGroupDemo />)
    const group = screen.getByRole("radiogroup", { name: "Delivery" })
    expect(document.getElementById(group.getAttribute("aria-labelledby")!)).toHaveTextContent("Delivery")
  })

  it("follows value when controlled, and changes only through onValueChange", async () => {
    const user = userEvent.setup()
    function Controlled() {
      const [value, setValue] = React.useState("standard")
      return (
        <>
          <Shipping value={value} onValueChange={(next) => setValue(next as string)} />
          <button type="button" onClick={() => setValue("overnight")}>
            Pick overnight
          </button>
        </>
      )
    }
    render(<Controlled />)
    await user.click(screen.getByRole("button", { name: "Pick overnight" }))
    expect(radio("Overnight")).toHaveAttribute("aria-checked", "true")
    await user.click(radio("Express"))
    expect(radio("Express")).toHaveAttribute("aria-checked", "true")
  })

  it("hands the caller's inputRef each radio's hidden input", () => {
    const inputRef = React.createRef<HTMLInputElement>()
    render(
      <RadioGroup aria-label="Size" name="size">
        <RadioGroupItem value="s" aria-label="Small" inputRef={inputRef} />
      </RadioGroup>,
    )
    expect(inputRef.current).toBeInstanceOf(HTMLInputElement)
    expect(inputRef.current).toHaveAttribute("value", "s")
  })
})

describe("RadioGroup, disabled and read-only", () => {
  it("keeps a disabled radio in reach of Tab when it is the one checked", { tags: ["@enhancement"] }, async () => {
    const user = userEvent.setup()
    render(
      <Field>
        <RadioGroup defaultValue="b" aria-label="Letters">
          <FieldItem>
            <FieldLabel>
              <RadioGroupItem value="a" />A
            </FieldLabel>
          </FieldItem>
          <FieldItem>
            <FieldLabel>
              <RadioGroupItem value="b" disabled />B
            </FieldLabel>
          </FieldItem>
        </RadioGroup>
      </Field>,
    )
    await user.tab()
    expect(radio("B")).toHaveFocus()
  })

  it("keeps a disabled group in reach of Tab, its arrows moving without choosing", { tags: ["@enhancement"] }, async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(
      <RadioGroup aria-label="Letters" disabled defaultValue="b" onValueChange={onValueChange}>
        <RadioGroupItem value="a" aria-label="A" />
        <RadioGroupItem value="b" aria-label="B" />
        <RadioGroupItem value="c" aria-label="C" />
      </RadioGroup>,
    )
    await user.tab()
    expect(radio("B")).toHaveFocus()
    await user.keyboard("{ArrowDown}")
    expect(radio("C")).toHaveFocus()
    await user.keyboard(" ")
    expect(radio("B")).toBeChecked()
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it("keeps a group in a disabled Field in reach of Tab, never chosen and left out of the form", { tags: ["@enhancement"] }, async () => {
    const user = userEvent.setup()
    const { container } = render(
      <form>
        <Field disabled name="letter">
          <RadioGroup defaultValue="b" aria-label="Letters">
            <FieldItem>
              <FieldLabel>
                <RadioGroupItem value="a" />A
              </FieldLabel>
            </FieldItem>
            <FieldItem>
              <FieldLabel>
                <RadioGroupItem value="b" />B
              </FieldLabel>
            </FieldItem>
          </RadioGroup>
        </Field>
      </form>,
    )
    expect(screen.getByRole("radiogroup")).toHaveAttribute("aria-disabled", "true")
    await user.tab()
    expect(radio("B")).toHaveFocus()
    await user.keyboard("{ArrowUp}")
    expect(radio("A")).toHaveFocus()
    await user.keyboard(" ")
    await user.click(radio("A"))
    expect(radio("B")).toBeChecked()
    // The labels still fade with the Field.
    expect(container.querySelector("[data-slot=field-label]")).toHaveAttribute("data-disabled")
    expect([...new FormData(container.querySelector("form")!).keys()]).toEqual([])
  })

  it("leaves a disabled radio out of the form, even when it is the checked one", () => {
    const { container } = render(
      <form>
        <Field>
          <RadioGroup name="letter" defaultValue="b" aria-label="Letters">
            <FieldItem>
              <FieldLabel>
                <RadioGroupItem value="b" disabled />B
              </FieldLabel>
            </FieldItem>
          </RadioGroup>
        </Field>
      </form>,
    )
    expect(new FormData(container.querySelector("form")!).get("letter")).toBeNull()
  })

  it("says why a radio is disabled through its Tooltip, as its description", { tags: ["@enhancement"] }, async () => {
    const user = userEvent.setup()
    render(<RadioGroupDisabled />)
    radio("United States (Virginia)").focus()
    await user.keyboard("{ArrowDown}")
    await waitFor(() => expect(radio("Asia (Tokyo)")).toHaveAccessibleDescription("Opens in December"))
  })

  it("read-only keeps its choice through clicks, Space and the arrows, says read-only, and is submitted", async () => {
    const user = userEvent.setup()
    const { container } = render(
      <form>
        <RadioGroupReadOnly />
      </form>,
    )
    const yearly = radio("Yearly")
    // ARIA puts read-only on the radiogroup; a radio has no aria-readonly of its own.
    expect(screen.getByRole("radiogroup", { name: "Billing" })).toHaveAttribute("aria-readonly", "true")
    expect(yearly).toHaveAccessibleDescription("Set by your organization. Ask an admin to change it.")
    await user.click(radio("Monthly"))
    yearly.focus()
    await user.keyboard("{ArrowUp}")
    await user.keyboard(" ")
    expect(yearly).toHaveAttribute("aria-checked", "true")
    expect(radio("Monthly")).toHaveAttribute("aria-checked", "false")
    expect(new FormData(container.querySelector("form")!).get("billing")).toBe("yearly")
  })

  it("marks a required group's radios required, and an invalid Field's radios invalid", () => {
    render(<RadioGroupInvalid />)
    for (const item of screen.getAllByRole("radio")) {
      expect(item).toHaveAttribute("aria-invalid", "true")
      expect(item).toHaveAccessibleDescription("Choose how we should reach you.")
    }
    expect(screen.getByRole("radiogroup")).toHaveAttribute("aria-required", "true")
  })
})

