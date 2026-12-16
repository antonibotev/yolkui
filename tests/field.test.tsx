import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { Checkbox, CheckboxGroup } from "@/components/ui/checkbox"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldItem,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldTitle,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import FieldDemo from "@/components/examples/field-demo"
import FieldHorizontal from "@/components/examples/field-horizontal"
import FieldValidation from "@/components/examples/field-validation"
import LabelDemo from "@/components/examples/label-demo"
import { expectNoA11yViolations } from "./a11y"

describe("Field orientation", () => {
  it("defaults to vertical and exposes it", () => {
    const { container } = render(<Field />)
    expect(container.querySelector("[data-slot=field]")).toHaveAttribute("data-orientation", "vertical")
  })

  it("horizontal: a control beside a label linked by htmlFor, the description in FieldContent", async () => {
    const user = userEvent.setup()
    const { container } = render(<FieldHorizontal />)
    const fields = container.querySelectorAll("[data-slot=field]")
    expect(fields[0]).toHaveAttribute("data-orientation", "horizontal")
    const digest = screen.getByRole("checkbox", { name: "Weekly digest" })
    await user.click(screen.getByText("Weekly digest"))
    expect(digest).toHaveAttribute("aria-checked", "true")
    expect(screen.getByRole("checkbox", { name: "Security alerts" })).toHaveAccessibleDescription(
      "New sign-ins and password changes, sent at once.",
    )
    expect(container.querySelector("[data-slot=field-group]")).toBeInTheDocument()
  })

  it("shadcn's radio markup works: a FieldSet with a legend, a Field per option", () => {
    const AnyField = Field as React.ComponentType<React.ComponentProps<typeof Field>>
    render(
      <FieldSet>
        <FieldLegend variant="label">Plan</FieldLegend>
        <RadioGroup defaultValue="a">
          <AnyField orientation="horizontal">
            <RadioGroupItem value="a" id="plan-a" />
            <FieldLabel htmlFor="plan-a">Alpha</FieldLabel>
          </AnyField>
        </RadioGroup>
      </FieldSet>,
    )
    expect(screen.getByRole("group", { name: "Plan" }).tagName).toBe("FIELDSET")
    expect(screen.getByRole("radio", { name: "Alpha" })).toHaveAttribute("aria-checked", "true")
    expect(screen.getByText("Plan")).toHaveAttribute("data-variant", "label")
  })
})

describe("Parts outside a Field", () => {
  it("a FieldDescription under a FieldSet's legend is a plain paragraph", () => {
    render(
      <FieldSet>
        <FieldLegend>Address</FieldLegend>
        <FieldDescription>Where we send the invoice.</FieldDescription>
      </FieldSet>,
    )
    expect(screen.getByText("Where we send the invoice.").tagName).toBe("P")
  })

  it("a FieldLabel around a whole Field (a choice card) names the control inside", async () => {
    const user = userEvent.setup()
    render(
      <RadioGroup defaultValue="starter" aria-label="Plan">
        <FieldLabel htmlFor="plan-pro">
          <Field orientation="horizontal">
            <FieldContent>
              <FieldTitle>Pro</FieldTitle>
              <FieldDescription>For teams.</FieldDescription>
            </FieldContent>
            <RadioGroupItem value="pro" id="plan-pro" />
          </Field>
        </FieldLabel>
      </RadioGroup>,
    )
    await user.click(screen.getByText("For teams."))
    // The whole label names it, title and description, as shadcn's choice card.
    expect(screen.getByRole("radio", { name: "Pro For teams." })).toHaveAttribute("aria-checked", "true")
  })

  it("FieldItem without a Field around the group still wires label and description", async () => {
    const user = userEvent.setup()
    render(
      <RadioGroup aria-label="Plan" defaultValue="a">
        <FieldItem>
          <FieldLabel>
            <RadioGroupItem value="a" />
            Alpha
          </FieldLabel>
          <FieldDescription>The first.</FieldDescription>
        </FieldItem>
        <FieldItem>
          <FieldLabel>
            <RadioGroupItem value="b" />
            Beta
          </FieldLabel>
        </FieldItem>
      </RadioGroup>,
    )
    expect(screen.getByRole("radio", { name: "Alpha" })).toHaveAccessibleDescription("The first.")
    await user.click(screen.getByText("Beta"))
    expect(screen.getByRole("radio", { name: "Beta" })).toHaveAttribute("aria-checked", "true")
    expect(screen.getByRole("radio", { name: "Alpha" })).toHaveAttribute("aria-checked", "false")
  })

  it("a FieldError outside a Field shows while it has content", () => {
    render(<FieldError errors={[{ message: "Pick one" }]} />)
    expect(screen.getByRole("alert")).toHaveTextContent("Pick one")
  })
})

describe("FieldError errors", () => {
  it("is announced as it appears: an alert that shows only while the field is invalid", () => {
    const { rerender } = render(
      <Field>
        <FieldError match="valueMissing">Enter your name.</FieldError>
      </Field>,
    )
    expect(screen.queryByRole("alert")).toBeNull()
    rerender(
      <Field invalid>
        <FieldError match>Enter your name.</FieldError>
      </Field>,
    )
    expect(screen.getByRole("alert")).toHaveTextContent("Enter your name.")
  })

  it("shows a form library's errors, each message once, as a list when several", () => {
    const { rerender } = render(
      <Field>
        <FieldError errors={[{ message: "Required" }, undefined, { message: "Required" }]} />
      </Field>,
    )
    expect(screen.getByRole("alert")).toHaveTextContent("Required")
    expect(screen.queryByRole("list")).toBeNull()
    rerender(
      <Field>
        <FieldError errors={[{ message: "Too short" }, { message: "Needs a number" }]} />
      </Field>,
    )
    expect(screen.getAllByRole("listitem").map((item) => item.textContent)).toEqual(["Too short", "Needs a number"])
  })

  it("renders nothing without errors or children", () => {
    const { container } = render(
      <Field invalid>
        <FieldError errors={[undefined]} />
      </Field>,
    )
    expect(container.querySelector("[data-slot=field-error]")).toBeNull()
  })
})

describe("FieldError and validation", () => {
  it("shows the message validate returns, with the icon, as an alert that describes the control", async () => {
    const user = userEvent.setup()
    render(
      <Field validationMode="onBlur" validate={(value) => (String(value).length < 3 ? "Use at least 3 characters." : null)}>
        <FieldLabel>Username</FieldLabel>
        <Input />
        <FieldError />
      </Field>,
    )
    const input = screen.getByRole("textbox", { name: "Username" })
    expect(screen.queryByRole("alert")).toBeNull()
    await user.type(input, "ab")
    await user.tab()
    const alert = await screen.findByRole("alert")
    expect(alert).toHaveTextContent("Use at least 3 characters.")
    expect(alert.querySelector("svg")).not.toBeNull()
    expect(input).toHaveAccessibleDescription("Use at least 3 characters.")
    await user.type(input, "c")
    await user.tab()
    await waitFor(() => expect(screen.queryByRole("alert")).toBeNull())
  })

  it("shows the browser's own message for a required field emptied", async () => {
    const user = userEvent.setup()
    render(
      <Field validationMode="onBlur">
        <FieldLabel>Name</FieldLabel>
        <Input required />
        <FieldError />
      </Field>,
    )
    // Base UI checks on blur once the value has changed.
    await user.type(screen.getByRole("textbox", { name: "Name" }), "a{Backspace}")
    await user.tab()
    expect((await screen.findByRole("alert")).textContent?.trim()).not.toBe("")
  })
})

describe("Label", () => {
  it("names a control by htmlFor and marks itself", () => {
    render(<LabelDemo />)
    expect(screen.getByRole("radio", { name: "Always light" })).toHaveAttribute("aria-checked", "true")
    expect(screen.getByText("Always dark")).toHaveAttribute("data-slot", "label")
  })
})

describe("Groups", () => {
  it("a disabled radio is left out of the form even when chosen", () => {
    const { container } = render(
      <form>
        <RadioGroup name="tier" defaultValue="a" aria-label="Tier">
          <RadioGroupItem value="a" aria-label="A" disabled />
          <RadioGroupItem value="b" aria-label="B" />
        </RadioGroup>
      </form>,
    )
    const form = container.querySelector("form")!
    expect(screen.getByRole("radio", { name: "A" })).toHaveAttribute("aria-checked", "true")
    expect(new FormData(form).get("tier")).toBeNull()
  })

  it("warns in development when a group has no name", { tags: ["@enhancement"] }, async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    render(
      <div>
        <RadioGroup>
          <RadioGroupItem value="a" aria-label="A" />
        </RadioGroup>
        <CheckboxGroup>
          <Checkbox aria-label="B" />
        </CheckboxGroup>
      </div>,
    )
    await waitFor(() => {
      expect(warn).toHaveBeenCalledWith(expect.stringContaining("YolkUI RadioGroup: the group has no name"), expect.anything())
      expect(warn).toHaveBeenCalledWith(expect.stringContaining("YolkUI CheckboxGroup: the group has no name"), expect.anything())
    })
    warn.mockRestore()
  })

  it("stays quiet for a legend inside, aria-label, or a FieldSet around it", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    render(
      <div>
        <RadioGroup>
          <FieldLegend>Inside</FieldLegend>
          <RadioGroupItem value="a" aria-label="A" />
        </RadioGroup>
        <RadioGroup aria-label="Labelled">
          <RadioGroupItem value="a" aria-label="A" />
        </RadioGroup>
        <FieldSet>
          <FieldLegend>Around</FieldLegend>
          <CheckboxGroup>
            <Checkbox aria-label="B" />
          </CheckboxGroup>
        </FieldSet>
      </div>,
    )
    await new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve, 0)))
    expect(warn).not.toHaveBeenCalledWith(expect.stringContaining("the group has no name"), expect.anything())
    warn.mockRestore()
  })
})

describe("FieldTitle and FieldSeparator", () => {
  it("render their slots, the separator's text over a hidden line", () => {
    const { container } = render(
      <FieldGroup>
        <FieldTitle>Billing</FieldTitle>
        <FieldSeparator>Or continue with</FieldSeparator>
        <FieldContent>
          <FieldDescription>x</FieldDescription>
        </FieldContent>
      </FieldGroup>,
    )
    expect(container.querySelector("[data-slot=field-title]")).toHaveTextContent("Billing")
    expect(container.querySelector("[data-slot=field-separator]")).toHaveAttribute("data-content")
    expect(container.querySelector("[data-slot=field-separator] > [aria-hidden]")).toBeInTheDocument()
  })

  it("has no accessibility violations", async () => {
    const { container } = render(
      <div>
        <FieldHorizontal />
        <LabelDemo />
        <Label htmlFor="solo">Solo</Label>
        <input id="solo" />
      </div>,
    )
    await expectNoA11yViolations(container)
  })
})

describe("Field, the docs examples", () => {
  it("names the control by its FieldLabel and describes it by its FieldDescription", () => {
    render(<FieldDemo />)
    const [plain] = screen.getAllByRole("textbox", { name: "Email" })
    expect(plain).toHaveAccessibleDescription("We only use it to send receipts.")
  })

  it("marks the control invalid in an invalid Field, with the error as its description", () => {
    render(<FieldDemo />)
    const invalid = screen.getAllByRole("textbox", { name: "Email" })[1]
    expect(invalid).toHaveAttribute("aria-invalid", "true")
    expect(invalid).toHaveAccessibleDescription("Enter a full address, like ada@yolkui.com.")
  })

  it("checks the username on blur and shows the message validate gives, after the description", async () => {
    const user = userEvent.setup()
    render(<FieldValidation />)
    const username = screen.getByRole("textbox", { name: "Username" })
    await user.click(username)
    await user.keyboard("x")
    await user.tab()
    await waitFor(() => expect(username).toHaveAccessibleDescription("Shown on your profile. Use 3 to 20 letters, numbers or dashes."))
    await user.clear(username)
    await user.type(username, "ada")
    await user.tab()
    await waitFor(() => expect(username).toHaveAccessibleDescription("Shown on your profile."))
  })

  it("lists a form library's errors under the password", () => {
    render(<FieldValidation />)
    expect(screen.getAllByRole("listitem").map((item) => item.textContent)).toEqual(["Use at least 12 characters.", "Add a number."])
  })

  it("has no axe violations in the demo, horizontal and validation examples", async () => {
    const { container } = render(
      <div>
        <FieldDemo />
        <FieldHorizontal />
        <FieldValidation />
      </div>,
    )
    await expectNoA11yViolations(container)
  })
})

