import * as React from "react"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { NativeSelect, NativeSelectOptGroup, NativeSelectOption } from "@/components/ui/native-select"
import NativeSelectDemoExample from "@/components/examples/native-select-demo"
import NativeSelectDisabledExample from "@/components/examples/native-select-disabled"
import NativeSelectGroupExample from "@/components/examples/native-select-group"
import NativeSelectGroupsExample from "@/components/examples/native-select-groups"
import NativeSelectInvalidExample from "@/components/examples/native-select-invalid"
import NativeSelectSizesExample from "@/components/examples/native-select-sizes"
import NativeSelectVariantsExample from "@/components/examples/native-select-variants"
import { expectNoA11yViolations } from "./a11y"

function Fruit(props: React.ComponentProps<typeof NativeSelect>) {
  return (
    <NativeSelect aria-label="Fruit" {...props}>
      <NativeSelectOption value="apple">Apple</NativeSelectOption>
      <NativeSelectOption value="pear">Pear</NativeSelectOption>
    </NativeSelect>
  )
}

describe("NativeSelect", () => {
  it("is a native select with its slots and defaults", () => {
    render(<Fruit />)
    const select = screen.getByRole("combobox", { name: "Fruit" })
    expect(select.tagName).toBe("SELECT")
    expect(select).toHaveAttribute("data-slot", "native-select")
    expect(select).toHaveAttribute("data-variant", "soft")
    expect(select).toHaveAttribute("data-size", "default")
    expect(select).toHaveAttribute("data-shape", "default")
    expect(select.parentElement).toHaveAttribute("data-slot", "native-select-wrapper")
    const icon = select.parentElement!.querySelector("[data-slot=native-select-icon]")
    expect(icon).toHaveAttribute("aria-hidden", "true")
    expect(screen.getAllByRole("option")[0]).toHaveAttribute("data-slot", "native-select-option")
  })

  it("puts className on the wrapper and the variant on the select", () => {
    render(<Fruit className="w-full" variant="outline" size="lg" shape="pill" />)
    const select = screen.getByRole("combobox", { name: "Fruit" })
    const surface = select.parentElement!
    expect(surface).toHaveClass("w-full", "rounded-full", "h-10", "border")
    expect(surface).not.toHaveClass("w-fit")
    expect(surface).toHaveAttribute("data-select-variant", "outline")
    expect(surface).toHaveAttribute("data-shape", "pill")
    expect(surface).not.toHaveAttribute("data-variant")
    expect(select).toHaveAttribute("data-variant", "outline")
    expect(select).toHaveAttribute("data-size", "lg")
    expect(select).toHaveClass("rounded-[inherit]", "bg-transparent")
  })

  it("never takes the native size or multiple attributes", () => {
    render(<Fruit size="sm" />)
    const select = screen.getByRole("combobox", { name: "Fruit" })
    expect(select).not.toHaveAttribute("size")
    expect(select).not.toHaveAttribute("multiple")
  })

  it("changes on selection and reports it", async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<Fruit defaultValue="apple" onChange={onChange} />)
    const select = screen.getByRole("combobox", { name: "Fruit" }) as HTMLSelectElement
    await user.selectOptions(select, "pear")
    expect(select.value).toBe("pear")
    expect(onChange).toHaveBeenCalledTimes(1)
  })

  it("reports the new value through onValueChange", async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Fruit defaultValue="apple" onValueChange={onValueChange} />)
    await user.selectOptions(screen.getByRole("combobox", { name: "Fruit" }), "pear")
    expect(onValueChange.mock.calls[0][0]).toBe("pear")
  })

  it("follows value when controlled", async () => {
    const user = userEvent.setup()
    function Controlled() {
      const [value, setValue] = React.useState("apple")
      return (
        <>
          <Fruit value={value} onChange={(event) => setValue(event.target.value)} />
          <output>{value}</output>
        </>
      )
    }
    render(<Controlled />)
    await user.selectOptions(screen.getByRole("combobox", { name: "Fruit" }), "pear")
    expect(screen.getByRole("status")).toHaveTextContent("pear")
  })

  it("submits its value with the form", () => {
    render(
      <form data-testid="form">
        <Fruit name="fruit" defaultValue="pear" />
      </form>,
    )
    const form = screen.getByTestId("form") as HTMLFormElement
    expect(new FormData(form).get("fruit")).toBe("pear")
  })

  it("is labelled and described by its Field", () => {
    render(
      <Field>
        <FieldLabel>Fruit</FieldLabel>
        <NativeSelect defaultValue="apple">
          <NativeSelectOption value="apple">Apple</NativeSelectOption>
        </NativeSelect>
        <FieldDescription>Pick one.</FieldDescription>
      </Field>,
    )
    const select = screen.getByRole("combobox", { name: "Fruit" })
    expect(select).toHaveAccessibleDescription("Pick one.")
  })

  it("is invalid in an invalid Field, with the error in its description", () => {
    render(<NativeSelectInvalidExample />)
    const select = screen.getByRole("combobox", { name: "Plan" })
    expect(select).toHaveAttribute("aria-invalid", "true")
    expect(select).toHaveAccessibleDescription(/Choose a plan to continue/)
  })

  it("is disabled by its Field and left out of the form", () => {
    render(<NativeSelectDisabledExample />)
    const select = screen.getByRole("combobox", { name: "Region" })
    expect(select).toBeDisabled()
  })

  it("shows the empty option as a placeholder and groups options", () => {
    render(<NativeSelectGroupsExample />)
    const select = screen.getByRole("combobox", { name: "Timezone" }) as HTMLSelectElement
    expect(select.value).toBe("")
    expect(screen.getByRole("option", { name: "Select a timezone" })).toBeDisabled()
    expect(screen.getByRole("group", { name: "Europe" })).toHaveAttribute("data-slot", "native-select-optgroup")
  })

  it("renders an optgroup", () => {
    render(
      <NativeSelect aria-label="City">
        <NativeSelectOptGroup label="Europe">
          <NativeSelectOption value="sofia">Sofia</NativeSelectOption>
        </NativeSelectOptGroup>
      </NativeSelect>,
    )
    expect(screen.getByRole("group", { name: "Europe" })).toContainElement(screen.getByRole("option", { name: "Sofia" }))
  })

  it("has no axe violations in the docs examples", async () => {
    const { container } = render(
      <>
        <NativeSelectDemoExample />
        <NativeSelectVariantsExample />
        <NativeSelectSizesExample />
        <NativeSelectGroupsExample />
        <NativeSelectInvalidExample />
        <NativeSelectDisabledExample />
        <NativeSelectGroupExample />
      </>,
    )
    await expectNoA11yViolations(container)
  })
})

describe("NativeSelect in a ButtonGroup", () => {
  it("joins the group as a field: the group squares its surface's corners", () => {
    render(<NativeSelectGroupExample />)
    const group = screen.getByRole("group", { name: "Amount" })
    const surface = screen.getByRole("combobox", { name: "Currency" }).parentElement!
    expect(surface.parentElement).toBe(group)
    expect(surface).toHaveAttribute("data-select-variant", "soft")
    // The group's selectors read the surface as a field, never as a button.
    expect(group.className).toContain("[data-select-variant=soft]")
    expect(screen.getByRole("textbox", { name: "Amount" })).toBeInTheDocument()
  })
})

describe("FieldError beside a NativeSelect", () => {
  it("is read with the select", () => {
    render(
      <Field invalid>
        <FieldLabel>Fruit</FieldLabel>
        <NativeSelect defaultValue="">
          <NativeSelectOption value="">None</NativeSelectOption>
        </NativeSelect>
        <FieldError match>Pick a fruit.</FieldError>
      </Field>,
    )
    expect(screen.getByRole("combobox", { name: "Fruit" })).toHaveAccessibleDescription(/Pick a fruit/)
  })
})

describe("NativeSelect, the behaviour list", () => {
  it("is one Tab stop, and Tab passes over a disabled select", async () => {
    const user = userEvent.setup()
    render(
      <>
        <Fruit />
        <NativeSelect aria-label="Off" disabled>
          <NativeSelectOption value="a">A</NativeSelectOption>
        </NativeSelect>
        <button type="button">Next</button>
      </>,
    )
    await user.tab()
    expect(screen.getByRole("combobox", { name: "Fruit" })).toHaveFocus()
    await user.tab()
    expect(screen.getByRole("button", { name: "Next" })).toHaveFocus()
  })

  it("never lets a disabled placeholder be chosen again once a value is picked", async () => {
    const user = userEvent.setup()
    render(<NativeSelectGroupsExample />)
    const select = screen.getByRole("combobox", { name: "Timezone" }) as HTMLSelectElement
    await user.selectOptions(select, "Europe/Paris")
    expect(select.value).toBe("Europe/Paris")
    await user.selectOptions(select, "")
    expect(select.value).toBe("Europe/Paris")
  })

  it("keeps required on the select, so an empty choice fails the form's check", () => {
    render(<NativeSelectInvalidExample />)
    const select = screen.getByRole("combobox", { name: "Plan" }) as HTMLSelectElement
    expect(select).toBeRequired()
    expect(select.checkValidity()).toBe(false)
  })

  it("says the size and shape on the surface and the select", () => {
    render(<NativeSelectSizesExample />)
    const select = screen.getByRole("combobox", { name: "Rows per page, xs pill" })
    expect(select).toHaveAttribute("data-size", "xs")
    expect(select).toHaveAttribute("data-shape", "pill")
    expect(select.parentElement).toHaveAttribute("data-shape", "pill")
  })

  it("hides its chevron from a reader", () => {
    render(<Fruit />)
    expect(document.querySelector("[data-slot=native-select-icon]")).toHaveAttribute("aria-hidden", "true")
  })

  it("names each select in a group by its own label, inside the group's name", () => {
    render(<NativeSelectGroupExample />)
    expect(screen.getByRole("group", { name: "Export" })).toContainElement(screen.getByRole("combobox", { name: "Format" }))
  })
})

