import * as React from "react"
import { fireEvent, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"

import { Field, FieldLabel } from "@/components/ui/field"
import { TokenInput } from "@/components/ui/token-input"
import { examples } from "@/components/examples"
import { expectNoA11yViolations } from "./a11y"

const field = () => screen.getByRole("textbox")
const tokens = () => screen.queryAllByRole("listitem").map((node) => node.textContent)
const removeButton = (name: string) => screen.getByRole("button", { name: `Remove ${name}` })
const status = (container: Element) => container.querySelector("[data-slot=token-input-status]")!

afterEach(() => vi.restoreAllMocks())

describe("Token Input", () => {
  describe("structure", () => {
    it("is a named text field after a list of its tokens, on Input's surface", () => {
      const { container } = render(<TokenInput aria-label="Tags" defaultValue={["design", "react"]} />)
      expect(screen.getByRole("textbox", { name: "Tags" })).toHaveAttribute("data-slot", "token-input-input")
      expect(screen.getByRole("list")).toBeInTheDocument()
      expect(tokens()).toEqual(["design", "react"])
      const root = container.querySelector("[data-slot=token-input]")!
      expect(root).toHaveClass("bg-soft", "shadow-soft", "rounded-lg", "h-auto", "min-h-9", "flex-wrap", "has-[:focus-visible:not(button)]:outline-2")
    })

    it("draws a token as a chip of the Combobox: 4px round, a faint ring, the × behind a line", () => {
      const { container } = render(<TokenInput aria-label="Tags" defaultValue={["design"]} />)
      const token = container.querySelector("[data-slot=token-input-token]")!
      expect(token).toHaveClass("h-6", "rounded-sm", "bg-secondary", "overflow-hidden", "after:inset-ring", "after:inset-ring-secondary-foreground/7")
      expect(token.querySelector("[data-slot=token-input-remove]")).toHaveClass("w-[calc(--spacing(6)+1px)]", "border-s", "border-secondary-foreground/7")
      expect(container.querySelector("[data-slot=token-input]")).toHaveClass("gap-1.25")
    })

    it("shows the focus of a token's × on the whole token", () => {
      const { container } = render(<TokenInput aria-label="Tags" defaultValue={["design"]} />)
      expect(container.querySelector("[data-slot=token-input-token]")).toHaveClass("has-[button:focus-visible]:outline-2", "has-[button:focus-visible]:outline-offset-2")
    })

    it("draws no list while there is no token", () => {
      render(<TokenInput aria-label="Tags" />)
      expect(screen.queryByRole("list")).toBeNull()
    })

    it("has the four heights of Input as a minimum, so it grows when tokens wrap", () => {
      const { container, rerender } = render(<TokenInput aria-label="Tags" size="xs" />)
      const root = () => container.querySelector("[data-slot=token-input]")!
      expect(root()).toHaveClass("min-h-7")
      rerender(<TokenInput aria-label="Tags" size="sm" />)
      expect(root()).toHaveClass("min-h-8")
      rerender(<TokenInput aria-label="Tags" size="lg" />)
      expect(root()).toHaveClass("min-h-10")
      expect(root()).toHaveAttribute("data-size", "lg")
    })

    it("sends className to the text input and containerClassName to the frame", () => {
      const { container } = render(<TokenInput aria-label="Tags" className="min-w-40" containerClassName="max-w-sm" />)
      expect(field()).toHaveClass("min-w-40", "flex-1")
      expect(field()).not.toHaveClass("min-w-20")
      expect(container.querySelector("[data-slot=token-input]")).toHaveClass("max-w-sm")
    })

    it("passes the input's own props on", () => {
      render(<TokenInput aria-label="Tags" placeholder="Add a tag" id="tags" inputMode="email" />)
      expect(field()).toHaveAttribute("placeholder", "Add a tag")
      expect(field()).toHaveAttribute("id", "tags")
      expect(field()).toHaveAttribute("inputmode", "email")
    })
  })

  describe("adding", () => {
    it("makes a token from the text on Enter and on a comma, trimmed, and clears the field", async () => {
      const user = userEvent.setup()
      const onValueChange = vi.fn()
      render(<TokenInput aria-label="Tags" onValueChange={onValueChange} />)
      await user.type(field(), "  design {Enter}")
      expect(tokens()).toEqual(["design"])
      expect(field()).toHaveValue("")
      await user.type(field(), "react,")
      expect(tokens()).toEqual(["design", "react"])
      expect(field()).toHaveValue("")
      expect(onValueChange).toHaveBeenLastCalledWith(["design", "react"])
    })

    it("adds nothing from an empty field, and a comma types nothing there", async () => {
      const user = userEvent.setup()
      const onValueChange = vi.fn()
      render(<TokenInput aria-label="Tags" onValueChange={onValueChange} />)
      await user.type(field(), "{Enter},   {Enter}")
      expect(onValueChange).not.toHaveBeenCalled()
      expect(field()).toHaveValue("   ")
    })

    it("leaves Enter in the empty field to the form", async () => {
      const user = userEvent.setup()
      const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault())
      render(
        <form onSubmit={onSubmit}>
          <TokenInput aria-label="Tags" />
          <button type="submit">Save</button>
        </form>,
      )
      await user.type(field(), "design{Enter}")
      expect(onSubmit).not.toHaveBeenCalled()
      await user.type(field(), "{Enter}")
      expect(onSubmit).toHaveBeenCalledTimes(1)
    })

    it("refuses a token that is already there, unless duplicates are allowed", async () => {
      const user = userEvent.setup()
      const { unmount } = render(<TokenInput aria-label="Tags" defaultValue={["design"]} />)
      await user.type(field(), "design{Enter}")
      expect(tokens()).toEqual(["design"])
      expect(field()).toHaveValue("design")
      unmount()
      render(<TokenInput aria-label="Tags" defaultValue={["design"]} allowDuplicates />)
      await user.type(field(), "design{Enter}")
      expect(tokens()).toEqual(["design", "design"])
    })

    it("stops at max", async () => {
      const user = userEvent.setup()
      render(<TokenInput aria-label="Tags" defaultValue={["a", "b"]} max={2} />)
      await user.type(field(), "c{Enter}")
      expect(tokens()).toEqual(["a", "b"])
      expect(field()).toHaveValue("c")
    })

    it("keeps text that validate refuses in the field", async () => {
      const user = userEvent.setup()
      const validate = vi.fn((token: string) => token.includes("@"))
      render(<TokenInput aria-label="Emails" validate={validate} />)
      await user.type(field(), "ada{Enter}")
      expect(tokens()).toEqual([])
      expect(field()).toHaveValue("ada")
      await user.type(field(), "@example.com{Enter}")
      expect(tokens()).toEqual(["ada@example.com"])
      expect(validate).toHaveBeenLastCalledWith("ada@example.com", [])
    })

    it("splits a paste on the delimiters and on new lines", () => {
      render(<TokenInput aria-label="Tags" defaultValue={["design"]} />)
      fireEvent.paste(field(), { clipboardData: { getData: () => "react, css\ndesign\n\n a11y " } })
      expect(tokens()).toEqual(["design", "react", "css", "a11y"])
    })

    it("pastes a single piece as plain text", () => {
      const onValueChange = vi.fn()
      render(<TokenInput aria-label="Tags" onValueChange={onValueChange} />)
      const event = fireEvent.paste(field(), { clipboardData: { getData: () => "react" } })
      expect(event).toBe(true)
      expect(onValueChange).not.toHaveBeenCalled()
    })

    it("takes other delimiters", async () => {
      const user = userEvent.setup()
      render(<TokenInput aria-label="Tags" delimiters={[" ", ";"]} />)
      await user.type(field(), "one two;three,four{Enter}")
      expect(tokens()).toEqual(["one", "two", "three,four"])
    })

    it("turns text left in the field into a token when focus leaves the field", async () => {
      const user = userEvent.setup()
      render(
        <>
          <TokenInput aria-label="Tags" />
          <button type="button">Next</button>
        </>,
      )
      await user.type(field(), "design")
      await user.tab()
      expect(tokens()).toEqual(["design"])
      expect(field()).toHaveValue("")
    })

    it("does not make a token of the text while an input method composes it", () => {
      const onValueChange = vi.fn()
      render(<TokenInput aria-label="Tags" onValueChange={onValueChange} />)
      fireEvent.change(field(), { target: { value: "にほん" } })
      fireEvent.keyDown(field(), { key: "Enter", keyCode: 229 })
      expect(onValueChange).not.toHaveBeenCalled()
    })
  })

  describe("removing", () => {
    it("names each remove button by its token and keeps it out of the Tab order", () => {
      render(<TokenInput aria-label="Tags" defaultValue={["design", "react"]} />)
      expect(removeButton("design")).toHaveAttribute("tabindex", "-1")
      expect(removeButton("react")).toHaveAttribute("type", "button")
    })

    it("removes a token on a press of its button", () => {
      const onValueChange = vi.fn()
      render(<TokenInput aria-label="Tags" defaultValue={["design", "react"]} onValueChange={onValueChange} />)
      fireEvent.click(removeButton("design"))
      expect(tokens()).toEqual(["react"])
      expect(onValueChange).toHaveBeenCalledWith(["react"])
    })

    it("steps onto the last token on Backspace in the empty field, and removes it on the next", async () => {
      const user = userEvent.setup()
      render(<TokenInput aria-label="Tags" defaultValue={["design", "react"]} />)
      await user.click(field())
      await user.keyboard("{Backspace}")
      expect(removeButton("react")).toHaveFocus()
      expect(tokens()).toEqual(["design", "react"])
      await user.keyboard("{Backspace}")
      expect(tokens()).toEqual(["design"])
      expect(removeButton("design")).toHaveFocus()
      await user.keyboard("{Delete}")
      expect(tokens()).toEqual([])
      expect(field()).toHaveFocus()
    })

    it("leaves Backspace alone while the field has text", async () => {
      const user = userEvent.setup()
      render(<TokenInput aria-label="Tags" defaultValue={["design"]} />)
      await user.type(field(), "ab{Backspace}")
      expect(field()).toHaveValue("a")
      expect(field()).toHaveFocus()
      expect(tokens()).toEqual(["design"])
    })

    it("moves between the tokens and back to the text with the arrow keys, Home and End", async () => {
      const user = userEvent.setup()
      render(<TokenInput aria-label="Tags" defaultValue={["a", "b", "c"]} />)
      await user.click(field())
      await user.keyboard("{ArrowLeft}")
      expect(removeButton("c")).toHaveFocus()
      await user.keyboard("{ArrowLeft}{ArrowLeft}{ArrowLeft}")
      expect(removeButton("a")).toHaveFocus()
      await user.keyboard("{ArrowRight}")
      expect(removeButton("b")).toHaveFocus()
      await user.keyboard("{End}")
      expect(field()).toHaveFocus()
      await user.keyboard("{ArrowLeft}{Home}")
      expect(removeButton("a")).toHaveFocus()
      await user.keyboard("{ArrowRight}{ArrowRight}{ArrowRight}")
      expect(field()).toHaveFocus()
    })

    it("swaps the arrow keys where the text runs right to left", async () => {
      const user = userEvent.setup()
      render(
        <div dir="rtl">
          <TokenInput aria-label="Tags" defaultValue={["a", "b"]} />
        </div>,
      )
      await user.click(field())
      await user.keyboard("{ArrowLeft}")
      expect(field()).toHaveFocus()
      await user.keyboard("{ArrowRight}")
      expect(removeButton("b")).toHaveFocus()
      await user.keyboard("{ArrowRight}")
      expect(removeButton("a")).toHaveFocus()
      await user.keyboard("{ArrowLeft}{ArrowLeft}")
      expect(field()).toHaveFocus()
    })
  })

  describe("what a screen reader hears", () => {
    it("says what was added and what was removed, in a polite status", async () => {
      const user = userEvent.setup()
      const { container } = render(<TokenInput aria-label="Tags" />)
      expect(status(container)).toHaveAttribute("role", "status")
      await user.type(field(), "design{Enter}")
      expect(status(container)).toHaveTextContent("design added")
      fireEvent.click(removeButton("design"))
      expect(status(container)).toHaveTextContent("design removed")
    })

    it("takes its words from you", async () => {
      const user = userEvent.setup()
      const { container } = render(<TokenInput aria-label="Tags" getRemoveLabel={(token) => `${token} entfernen`} getAnnouncement={(token, change) => `${token}: ${change}`} />)
      await user.type(field(), "design{Enter}")
      expect(screen.getByRole("button", { name: "design entfernen" })).toBeInTheDocument()
      expect(status(container)).toHaveTextContent("design: added")
    })
  })

  describe("controlled", () => {
    it("follows the tokens you hold", async () => {
      const user = userEvent.setup()
      const onValueChange = vi.fn()
      const { rerender } = render(<TokenInput aria-label="Tags" value={["a"]} onValueChange={onValueChange} />)
      await user.type(field(), "b{Enter}")
      expect(onValueChange).toHaveBeenCalledWith(["a", "b"])
      expect(tokens()).toEqual(["a"])
      rerender(<TokenInput aria-label="Tags" value={["a", "b"]} onValueChange={onValueChange} />)
      expect(tokens()).toEqual(["a", "b"])
    })
  })

  describe("disabled and read-only", () => {
    it("is a disabled input with no remove buttons, and sends nothing", () => {
      const { container } = render(
        <form>
          <TokenInput aria-label="Tags" name="tags" disabled defaultValue={["design"]} />
        </form>,
      )
      expect(field()).toBeDisabled()
      expect(screen.queryByRole("button")).toBeNull()
      expect(tokens()).toEqual(["design"])
      expect(new FormData(container.querySelector("form")!).getAll("tags")).toEqual([])
    })

    it("shows its tokens read-only with no remove buttons, changes nothing and still sends them", async () => {
      const user = userEvent.setup()
      const onValueChange = vi.fn()
      const { container } = render(
        <form>
          <TokenInput aria-label="Tags" name="tags" readOnly defaultValue={["design"]} onValueChange={onValueChange} />
        </form>,
      )
      expect(field()).toHaveAttribute("readonly")
      expect(screen.queryByRole("button")).toBeNull()
      await user.click(field())
      await user.keyboard("{Backspace}")
      fireEvent.paste(field(), { clipboardData: { getData: () => "a, b" } })
      expect(onValueChange).not.toHaveBeenCalled()
      expect(new FormData(container.querySelector("form")!).getAll("tags")).toEqual(["design"])
    })
  })

  describe("forms and Field", () => {
    it("sends each token under its name", async () => {
      const user = userEvent.setup()
      const { container } = render(
        <form>
          <TokenInput aria-label="Tags" name="tags" defaultValue={["design"]} />
        </form>,
      )
      await user.type(field(), "react{Enter}")
      expect(new FormData(container.querySelector("form")!).getAll("tags")).toEqual(["design", "react"])
    })

    it("takes its name from a FieldLabel, with no warning", async () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
      render(
        <Field>
          <FieldLabel>Skills</FieldLabel>
          <TokenInput />
        </Field>,
      )
      await new Promise((resolve) => requestAnimationFrame(() => resolve(null)))
      expect(screen.getByRole("textbox", { name: "Skills" })).toBeInTheDocument()
      expect(warn).not.toHaveBeenCalled()
    })

    it("puts the caret in the text on a press of the frame", () => {
      const { container } = render(<TokenInput aria-label="Tags" defaultValue={["design"]} />)
      fireEvent.mouseDown(container.querySelector("[data-slot=token-input]")!)
      expect(field()).toHaveFocus()
    })
  })

  describe("development warnings", () => {
    it("warns when nothing names the field", async () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
      render(<TokenInput aria-label="Tags" />)
      await new Promise((resolve) => requestAnimationFrame(() => resolve(null)))
      expect(warn).not.toHaveBeenCalled()
      render(<TokenInput />)
      await new Promise((resolve) => requestAnimationFrame(() => resolve(null)))
      expect(warn).toHaveBeenCalledWith(expect.stringContaining("TokenInput: give it a name"))
    })
  })

  describe("examples", () => {
    const own = Object.entries(examples).filter(([name]) => name.startsWith("token-input-"))

    it("has an example for every case on its docs page", () => {
      expect(own.map(([name]) => name).sort()).toEqual(["demo", "disabled", "form", "max", "rtl", "sizes", "validate"].map((name) => `token-input-${name}`))
    })

    it.each(own)("%s names every field and has no axe violations and no warning", async (_name, Example) => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
      const { container } = render(<Example />)
      await new Promise((resolve) => requestAnimationFrame(() => resolve(null)))
      for (const input of screen.getAllByRole("textbox")) expect(input).toHaveAccessibleName()
      expect(warn).not.toHaveBeenCalled()
      await expectNoA11yViolations(container)
    })

    it("counts the invited people as they are added", async () => {
      const user = userEvent.setup()
      const Example = examples["token-input-validate"]
      render(<Example />)
      expect(screen.getByText(/1 person invited/)).toBeInTheDocument()
      await user.type(field(), "not an email{Enter}")
      expect(screen.getByText(/1 person invited/)).toBeInTheDocument()
      await user.clear(field())
      await user.type(field(), "grace@example.com{Enter}")
      expect(screen.getByText(/2 people invited/)).toBeInTheDocument()
    })
  })
})
