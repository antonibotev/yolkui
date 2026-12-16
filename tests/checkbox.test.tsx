import * as React from "react"
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { Checkbox, CheckboxGroup } from "@/components/ui/checkbox"
import { Field, FieldDescription, FieldError, FieldItem, FieldLabel, FieldLegend } from "@/components/ui/field"
import { Label } from "@/components/ui/label"
import CheckboxDemo from "@/components/examples/checkbox-demo"
import CheckboxGroupExample from "@/components/examples/checkbox-group"
import CheckboxDisabledExample from "@/components/examples/checkbox-disabled"
import CheckboxInvalid from "@/components/examples/checkbox-invalid"
import CheckboxReadOnly from "@/components/examples/checkbox-read-only"
import { expectNoA11yViolations } from "./a11y"

// Checkbox's behaviour list: the WAI-ARIA checkbox pattern (tests/apg-coverage.ts maps
// each of its lines here), Base UI's props and our design decisions. What jsdom
// cannot measure (sizes, colours, the hover on the label, forced colors) is in
// e2e/checkbox.spec.ts.

function Labelled(props: React.ComponentProps<typeof Checkbox>) {
  return (
    <Field>
      <FieldLabel>
        <Checkbox {...props} />
        Remember this device
      </FieldLabel>
      <FieldDescription>Stay signed in for 30 days.</FieldDescription>
    </Field>
  )
}

/** The checked state of every checkbox in the group example: parent first. */
const states = () => screen.getAllByRole("checkbox").map((box) => box.getAttribute("aria-checked"))

describe("Checkbox", () => {
  describe("structure", () => {
    it("is a checkbox named by the label around it and described by the description", () => {
      render(<Labelled />)
      const box = screen.getByRole("checkbox", { name: "Remember this device" })
      expect(box).toHaveAccessibleDescription("Stay signed in for 30 days.")
    })

    it("takes its name from aria-label, or from visible text through aria-labelledby", () => {
      render(
        <div>
          <Checkbox aria-label="Select row" />
          <span id="all">Select all</span>
          <Checkbox aria-labelledby="all" />
        </div>,
      )
      expect(screen.getByRole("checkbox", { name: "Select row" })).toBeInTheDocument()
      expect(screen.getByRole("checkbox", { name: "Select all" })).toHaveAttribute("aria-labelledby", "all")
    })

    it("is named by a sibling label with htmlFor, which toggles it too", async () => {
      const user = userEvent.setup()
      render(
        <div>
          <Checkbox id="terms" />
          <Label htmlFor="terms">Accept the terms</Label>
        </div>,
      )
      const box = screen.getByRole("checkbox", { name: "Accept the terms" })
      await user.click(screen.getByText("Accept the terms"))
      expect(box).toHaveAttribute("aria-checked", "true")
    })

    it("says aria-checked false when unchecked, true when checked and mixed when partly checked", () => {
      render(
        <div>
          <Checkbox aria-label="Off" />
          <Checkbox aria-label="On" defaultChecked />
          <Checkbox aria-label="Some" indeterminate />
        </div>,
      )
      expect(screen.getByRole("checkbox", { name: "Off" })).toHaveAttribute("aria-checked", "false")
      expect(screen.getByRole("checkbox", { name: "On" })).toHaveAttribute("aria-checked", "true")
      expect(screen.getByRole("checkbox", { name: "Some" })).toHaveAttribute("aria-checked", "mixed")
    })

    it("shows a tick when checked and a dash when mixed, and nothing when unchecked", () => {
      const { rerender, container } = render(<Checkbox aria-label="All" checked onCheckedChange={() => {}} />)
      // The tick and the dash are both in the indicator; data-indeterminate on the box
      // picks one in CSS (measured in the browser tests).
      expect(container.querySelectorAll("[data-slot=checkbox-indicator] svg")).toHaveLength(2)
      rerender(<Checkbox aria-label="All" indeterminate />)
      expect(screen.getByRole("checkbox")).toHaveAttribute("data-indeterminate")
      expect(container.querySelector("[data-slot=checkbox-indicator]")).not.toBeNull()
      rerender(<Checkbox aria-label="All" />)
      expect(container.querySelector("[data-slot=checkbox-indicator]")).toBeNull()
    })

    it("hides its glyphs from a screen reader", () => {
      const { container } = render(<Checkbox aria-label="All" defaultChecked />)
      for (const svg of container.querySelectorAll("svg")) expect(svg).toHaveAttribute("aria-hidden", "true")
    })

    it("is a peer, so a sibling label can read its data-disabled and data-checked", { tags: ["@enhancement"] }, () => {
      render(<Checkbox disabled aria-label="Terms" />)
      expect(screen.getByRole("checkbox")).toHaveClass("peer")
    })

    it("still hands the caller's ref the box", () => {
      const ref = React.createRef<HTMLElement>()
      render(<Checkbox ref={ref as React.Ref<HTMLButtonElement>} aria-label="Row" />)
      expect(ref.current).toBe(screen.getByRole("checkbox"))
    })

    it("hands the caller's inputRef the hidden input", () => {
      const inputRef = React.createRef<HTMLInputElement>()
      render(<Checkbox inputRef={inputRef} aria-label="Row" name="row" />)
      expect(inputRef.current).toBeInstanceOf(HTMLInputElement)
      expect(inputRef.current).toHaveAttribute("name", "row")
    })
  })

  describe("keyboard and pointer", () => {
    it("toggles on a click, on its label and with Space", async () => {
      const user = userEvent.setup()
      const onCheckedChange = vi.fn()
      render(<Labelled onCheckedChange={onCheckedChange} />)
      const box = screen.getByRole("checkbox")
      await user.click(box)
      expect(box).toHaveAttribute("aria-checked", "true")
      await user.click(screen.getByText("Remember this device"))
      expect(box).toHaveAttribute("aria-checked", "false")
      box.focus()
      await user.keyboard(" ")
      expect(box).toHaveAttribute("aria-checked", "true")
      expect(onCheckedChange).toHaveBeenCalledTimes(3)
    })

    it("is one Tab stop each, in the order of the page", async () => {
      const user = userEvent.setup()
      render(<CheckboxDemo />)
      await user.tab()
      expect(screen.getByRole("checkbox", { name: "Remember this device" })).toHaveFocus()
      await user.tab()
      expect(screen.getByRole("checkbox", { name: "Product updates" })).toHaveFocus()
    })

    it("does not toggle on Enter, as a native checkbox", { tags: ["@enhancement"] }, async () => {
      const user = userEvent.setup()
      render(<Checkbox aria-label="Row" />)
      screen.getByRole("checkbox").focus()
      await user.keyboard("{Enter}")
      expect(screen.getByRole("checkbox")).toHaveAttribute("aria-checked", "false")
    })

    it("follows checked when controlled, and changes only through onCheckedChange", async () => {
      const user = userEvent.setup()
      function Controlled() {
        const [checked, setChecked] = React.useState(false)
        return (
          <>
            <Checkbox aria-label="Row" checked={checked} onCheckedChange={setChecked} />
            <button type="button" onClick={() => setChecked(true)}>
              Check from outside
            </button>
          </>
        )
      }
      render(<Controlled />)
      const box = screen.getByRole("checkbox")
      await user.click(screen.getByRole("button"))
      expect(box).toHaveAttribute("aria-checked", "true")
      await user.click(box)
      expect(box).toHaveAttribute("aria-checked", "false")
    })
  })

  describe("disabled and read-only", () => {
    it("stays focusable when disabled, and never changes", { tags: ["@enhancement"] }, async () => {
      const user = userEvent.setup()
      const onCheckedChange = vi.fn()
      render(<Labelled disabled onCheckedChange={onCheckedChange} />)
      const box = screen.getByRole("checkbox")
      expect(box).toHaveAttribute("aria-disabled", "true")
      await user.tab()
      expect(box).toHaveFocus()
      await user.keyboard(" ")
      await user.click(box)
      await user.click(screen.getByText("Remember this device"))
      expect(box).toHaveAttribute("aria-checked", "false")
      expect(onCheckedChange).not.toHaveBeenCalled()
    })

    it("says why it is disabled through its Tooltip, as its description, on keyboard focus", { tags: ["@enhancement"] }, async () => {
      const user = userEvent.setup()
      render(<CheckboxDisabledExample />)
      await user.tab()
      const box = screen.getByRole("checkbox", { name: "Require single sign-on" })
      expect(box).toHaveFocus()
      await waitFor(() => expect(box).toHaveAccessibleDescription("Available on the Business plan"))
    })

    it("leaves a disabled checkbox out of the form", () => {
      const { container } = render(
        <form>
          <Labelled name="remember" value="yes" defaultChecked disabled />
        </form>,
      )
      expect(new FormData(container.querySelector("form")!).get("remember")).toBeNull()
    })

    it("read-only never changes and is submitted", async () => {
      const user = userEvent.setup()
      const { container } = render(
        <form>
          <Labelled name="remember" value="yes" defaultChecked readOnly />
        </form>,
      )
      const box = screen.getByRole("checkbox")
      expect(box).toHaveAttribute("aria-readonly", "true")
      expect(box).not.toHaveAttribute("aria-disabled")
      await user.click(box)
      await user.click(screen.getByText("Remember this device"))
      box.focus()
      await user.keyboard(" ")
      expect(box).toHaveAttribute("aria-checked", "true")
      // A click on the label used to flip the hidden input (react#9023); it settles a tick later.
      await new Promise((resolve) => setTimeout(resolve, 0))
      expect(new FormData(container.querySelector("form")!).get("remember")).toBe("yes")
    })

    it("read-only keeps its full strength and drops the pointer", { tags: ["@enhancement"] }, () => {
      render(<CheckboxReadOnly />)
      const box = screen.getByRole("checkbox", { name: "Keep an audit log" })
      expect(box).toHaveAttribute("data-readonly")
      expect(box).not.toHaveAttribute("data-disabled")
      expect(box).toHaveAccessibleDescription("Set by your organization. Ask an admin to change it.")
    })
  })

  describe("forms", () => {
    it("submits its value with a form, and nothing when unchecked", async () => {
      const user = userEvent.setup()
      const { container } = render(
        <form>
          <Labelled name="remember" value="yes" />
        </form>,
      )
      const form = container.querySelector("form")!
      expect(new FormData(form).get("remember")).toBeNull()
      await user.click(screen.getByRole("checkbox"))
      expect(new FormData(form).get("remember")).toBe("yes")
    })

    it("submits uncheckedValue while unchecked", async () => {
      const user = userEvent.setup()
      const { container } = render(
        <form>
          <Labelled name="remember" value="yes" uncheckedValue="no" />
        </form>,
      )
      const form = container.querySelector("form")!
      expect(new FormData(form).get("remember")).toBe("no")
      await user.click(screen.getByRole("checkbox"))
      expect(new FormData(form).get("remember")).toBe("yes")
    })

    it("is invalid inside an invalid Field, and the error describes it", () => {
      render(<CheckboxInvalid />)
      const box = screen.getByRole("checkbox", { name: "I agree to the terms" })
      expect(box).toHaveAttribute("aria-invalid", "true")
      expect(box).toHaveAccessibleDescription("Accept the terms to continue.")
    })

    it("marks a required checkbox's input required, so the browser stops the form", () => {
      const { container } = render(<CheckboxInvalid />)
      expect(container.querySelector("input[name=terms]")).toBeRequired()
    })
  })

  describe("group", () => {
    it("is a group named by its legend through aria-labelledby", () => {
      render(<CheckboxGroupExample />)
      // One group: the fieldset renders the checkbox group itself.
      expect(screen.getAllByRole("group")).toHaveLength(1)
      const group = screen.getByRole("group", { name: "Notify me about" })
      expect(group).toHaveAttribute("data-slot", "checkbox-group")
      expect(document.getElementById(group.getAttribute("aria-labelledby")!)).toHaveTextContent("Notify me about")
    })

    it("a parent checks every child and is mixed while only some are", async () => {
      const user = userEvent.setup()
      render(<CheckboxGroupExample />)
      const parent = screen.getByRole("checkbox", { name: "All activity" })
      const followers = screen.getByRole("checkbox", { name: "New followers" })
      expect(parent).toHaveAttribute("aria-checked", "mixed")
      await user.click(parent)
      expect(parent).toHaveAttribute("aria-checked", "true")
      expect(followers).toHaveAttribute("aria-checked", "true")
      await user.click(parent)
      expect(screen.getByRole("checkbox", { name: "Mentions" })).toHaveAttribute("aria-checked", "false")
      await user.click(followers)
      expect(parent).toHaveAttribute("aria-checked", "mixed")
    })

    it("a parent cycles mixed, all, none, and back to the children it had", async () => {
      const user = userEvent.setup()
      render(<CheckboxGroupExample />)
      const parent = screen.getByRole("checkbox", { name: "All activity" })
      expect(states()).toEqual(["mixed", "true", "true", "false"])
      await user.click(parent)
      expect(states()).toEqual(["true", "true", "true", "true"])
      await user.click(parent)
      expect(states()).toEqual(["false", "false", "false", "false"])
      await user.click(parent)
      expect(states()).toEqual(["mixed", "true", "true", "false"])
    })

    it("a parent points at its children with aria-controls", () => {
      render(<CheckboxGroupExample />)
      const parent = screen.getByRole("checkbox", { name: "All activity" })
      const children = ["Mentions", "Comments", "New followers"].map((name) => screen.getByRole("checkbox", { name }))
      const ids = parent.getAttribute("aria-controls")!.split(/\s+/)
      for (const child of children) {
        // Base UI points at the hidden input of each child, which names it the same.
        const input = child.nextElementSibling as HTMLElement
        expect(ids.includes(child.id) || ids.includes(input.id)).toBe(true)
      }
    })

    it("a group submits one entry per checked child, and nothing for the parent", async () => {
      const user = userEvent.setup()
      const { container } = render(
        <form>
          <CheckboxGroupExample />
        </form>,
      )
      const form = container.querySelector("form")!
      expect(new FormData(form).getAll("notify")).toEqual(["mentions", "comments"])
      await user.click(screen.getByRole("checkbox", { name: "All activity" }))
      expect(new FormData(form).getAll("notify")).toEqual(["mentions", "comments", "followers"])
      expect([...new FormData(form).keys()].every((key) => key === "notify")).toBe(true)
    })

    it("starts from defaultValue when it holds its own value", async () => {
      const user = userEvent.setup()
      render(
        <CheckboxGroup aria-label="Toppings" defaultValue={["cheese"]}>
          <Checkbox name="top" value="cheese" aria-label="Cheese" />
          <Checkbox name="top" value="olives" aria-label="Olives" />
        </CheckboxGroup>,
      )
      expect(screen.getByRole("checkbox", { name: "Cheese" })).toHaveAttribute("aria-checked", "true")
      await user.click(screen.getByRole("checkbox", { name: "Olives" }))
      expect(screen.getByRole("checkbox", { name: "Olives" })).toHaveAttribute("aria-checked", "true")
    })

    it("a disabled group disables every child, which stays focusable", { tags: ["@enhancement"] }, async () => {
      const user = userEvent.setup()
      render(
        <CheckboxGroup disabled>
          <FieldLegend>Toppings</FieldLegend>
          <FieldItem>
            <FieldLabel>
              <Checkbox name="top" value="cheese" />
              Cheese
            </FieldLabel>
          </FieldItem>
        </CheckboxGroup>,
      )
      const box = screen.getByRole("checkbox", { name: "Cheese" })
      expect(box).toHaveAttribute("aria-disabled", "true")
      await user.tab()
      expect(box).toHaveFocus()
      await user.click(box)
      expect(box).toHaveAttribute("aria-checked", "false")
    })

    it("a group's error is read on each checkbox, not again on the group", () => {
      render(
        <Field invalid>
          <CheckboxGroup aria-label="Notify me about">
            <FieldItem>
              <FieldLabel>
                <Checkbox name="n" value="a" />
                Mentions
              </FieldLabel>
            </FieldItem>
          </CheckboxGroup>
          <FieldError match>Pick at least one.</FieldError>
        </Field>,
      )
      expect(screen.getByRole("group", { name: "Notify me about" })).not.toHaveAttribute("aria-describedby")
      expect(screen.getByRole("checkbox", { name: "Mentions" })).toHaveAccessibleDescription("Pick at least one.")
    })

    it("keeps a description passed to the group", () => {
      render(
        <>
          <p id="hint">Pick any.</p>
          <CheckboxGroup aria-label="Toppings" aria-describedby="hint">
            <Checkbox name="top" value="cheese" aria-label="Cheese" />
          </CheckboxGroup>
        </>,
      )
      expect(screen.getByRole("group", { name: "Toppings" })).toHaveAccessibleDescription("Pick any.")
    })
  })

  describe("naming warnings", () => {
    it("warns in development when nothing names it", { tags: ["@enhancement"] }, async () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
      render(<Checkbox />)
      await waitFor(() => expect(warn).toHaveBeenCalledWith(expect.stringContaining("YolkUI Checkbox: it has no name"), expect.anything()))
      warn.mockRestore()
    })

    it("warns in development when nothing names a group", { tags: ["@enhancement"] }, async () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
      render(
        <CheckboxGroup>
          <Checkbox aria-label="Cheese" />
        </CheckboxGroup>,
      )
      await waitFor(() => expect(warn).toHaveBeenCalledWith(expect.stringContaining("YolkUI CheckboxGroup: the group has no name"), expect.anything()))
      warn.mockRestore()
    })

    it("stays quiet for every way of naming it", async () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
      render(
        <div>
          <Labelled />
          <Checkbox aria-label="Select row" />
          <span id="col">Select all</span>
          <Checkbox aria-labelledby="col" />
          <label htmlFor="terms">Terms</label>
          <Checkbox id="terms" />
          <CheckboxGroupExample />
          <CheckboxDisabledExample />
          <CheckboxReadOnly />
        </div>,
      )
      // The check runs a frame after mount.
      await new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve, 0)))
      expect(warn).not.toHaveBeenCalledWith(expect.stringContaining("YolkUI Checkbox"), expect.anything())
      warn.mockRestore()
    })
  })

  describe("accessibility", () => {
    it("has no accessibility violations unchecked, checked, mixed, invalid, disabled and read-only", async () => {
      const { container } = render(
        <div>
          <CheckboxDemo />
          <Labelled defaultChecked disabled />
          <CheckboxGroupExample />
          <CheckboxInvalid />
          <CheckboxDisabledExample />
          <CheckboxReadOnly />
        </div>,
      )
      await expectNoA11yViolations(container)
    })
  })
})
