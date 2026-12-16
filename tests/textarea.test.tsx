import * as React from "react"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Textarea } from "@/components/ui/textarea"
import TextareaDemo from "@/components/examples/textarea-demo"
import TextareaRows from "@/components/examples/textarea-rows"
import TextareaStates from "@/components/examples/textarea-states"
import { expectNoA11yViolations } from "./a11y"

// Textarea's behaviour list: a native textarea (no WAI-ARIA pattern), our design
// decisions for it and the props it takes. Heights, hover, focus and forced
// colors are measured in e2e/textarea.spec.ts.

describe("Textarea", () => {
  describe("structure", () => {
    it("is a multi-line textbox named by its FieldLabel and described by its description", () => {
      render(
        <Field>
          <FieldLabel>Notes</FieldLabel>
          <Textarea />
          <FieldDescription>Only your team sees these.</FieldDescription>
        </Field>,
      )
      const field = screen.getByRole("textbox", { name: "Notes" })
      expect(field.tagName).toBe("TEXTAREA")
      expect(field).toHaveAccessibleDescription("Only your team sees these.")
    })

    it("takes its name from aria-label without a Field", () => {
      render(<Textarea aria-label="Message" />)
      expect(screen.getByRole("textbox", { name: "Message" })).toBeInTheDocument()
    })

    it("still hands the caller's ref the textarea", () => {
      const ref = React.createRef<HTMLTextAreaElement>()
      render(<Textarea aria-label="Message" ref={ref} />)
      expect(ref.current).toBe(screen.getByRole("textbox"))
    })
  })

  describe("typing and the keyboard", () => {
    it("starts from defaultValue, and Enter starts a new line", async () => {
      const user = userEvent.setup()
      render(<TextareaDemo />)
      const field = screen.getByRole("textbox", { name: "Notes" })
      await user.click(field)
      await user.keyboard("{End}{Enter}Done.")
      expect(field).toHaveValue("Ship the Input next, then Avatar and Card.\nDone.")
    })

    it("lets Tab leave the field rather than type a tab", async () => {
      const user = userEvent.setup()
      render(
        <>
          <Textarea aria-label="Message" />
          <button type="button">Send</button>
        </>,
      )
      await user.click(screen.getByRole("textbox"))
      await user.tab()
      expect(screen.getByRole("button", { name: "Send" })).toHaveFocus()
      expect(screen.getByRole("textbox")).toHaveValue("")
    })

    it("follows value when controlled", async () => {
      const user = userEvent.setup()
      function Controlled() {
        const [value, setValue] = React.useState("Hi")
        return <Textarea aria-label="Message" value={value} onChange={(event) => setValue(event.target.value.toUpperCase())} />
      }
      render(<Controlled />)
      await user.type(screen.getByRole("textbox"), " there")
      expect(screen.getByRole("textbox")).toHaveValue("HI THERE")
    })

    it("submits its text under its name", async () => {
      const user = userEvent.setup()
      const { container } = render(
        <form>
          <Textarea aria-label="Message" name="message" />
        </form>,
      )
      await user.type(screen.getByRole("textbox"), "Hello")
      expect(new FormData(container.querySelector("form")!).get("message")).toBe("Hello")
    })
  })

  describe("states", () => {
    it("is invalid inside an invalid Field, with the error as its description", () => {
      render(<TextareaStates />)
      const field = screen.getByRole("textbox", { name: "Message" })
      expect(field).toHaveAttribute("aria-invalid", "true")
      expect(field).toHaveAccessibleDescription("Write at least 20 characters.")
    })

    it("keeps a read-only field in the Tab order and the form, and its text cannot change", async () => {
      const user = userEvent.setup()
      const { container } = render(
        <form>
          <Field>
            <FieldLabel>Terms</FieldLabel>
            <Textarea name="terms" readOnly defaultValue="Cancel any time." />
          </Field>
        </form>,
      )
      const field = screen.getByRole("textbox", { name: "Terms" })
      await user.tab()
      expect(field).toHaveFocus()
      await user.keyboard("x")
      expect(field).toHaveValue("Cancel any time.")
      expect(new FormData(container.querySelector("form")!).get("terms")).toBe("Cancel any time.")
    })

    it("leaves a disabled field out of the Tab order and the form, and says why in its description", async () => {
      const user = userEvent.setup()
      render(<TextareaStates />)
      const notes = screen.getByRole("textbox", { name: "Notes" })
      expect(notes).toBeDisabled()
      expect(notes).toHaveAccessibleDescription("Unarchive the project to edit its notes.")
      await user.tab()
      await user.tab()
      await user.tab()
      expect(notes).not.toHaveFocus()
    })
  })

  describe("height", () => {
    it("starts as many lines tall as rows asks, and keeps the rows attribute", () => {
      render(<TextareaRows />)
      const field = screen.getByRole("textbox", { name: "Release notes" })
      expect(field).toHaveAttribute("rows", "6")
      expect(field.style.minHeight).toBe("calc(6lh + 1rem)")
    })

    it("lets a minHeight passed in style win over rows", () => {
      render(<Textarea aria-label="Message" rows={6} style={{ minHeight: 40 }} />)
      expect(screen.getByRole("textbox").style.minHeight).toBe("40px")
    })
  })

  describe("accessibility", () => {
    it("has no axe violations at rest, invalid, read-only, disabled and with rows", async () => {
      const { container } = render(
        <div>
          <TextareaDemo />
          <TextareaStates />
          <TextareaRows />
        </div>,
      )
      await expectNoA11yViolations(container)
    })
  })
})
