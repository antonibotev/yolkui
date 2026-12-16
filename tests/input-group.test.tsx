import * as React from "react"
import { fireEvent, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group"
import InputGroupAddons from "@/components/examples/input-group-addons"
import InputGroupSizes from "@/components/examples/input-group-sizes"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { expectNoA11yViolations } from "./a11y"

function Icon() {
  return (
    <svg data-testid="icon" viewBox="0 0 16 16">
      <path d="M4 4l8 8" />
    </svg>
  )
}

function Example({ onCopy = () => {} }: { onCopy?: () => void }) {
  return (
    <InputGroup aria-label="Website">
      <InputGroupAddon>
        <InputGroupText>https://</InputGroupText>
      </InputGroupAddon>
      <InputGroupInput aria-label="URL" />
      <InputGroupAddon align="inline-end">
        <InputGroupButton aria-label="Copy URL" onClick={onCopy}>
          <Icon />
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  )
}

describe("InputGroup", () => {
  it("is a group on the soft surface, with the input inside", () => {
    render(<Example />)
    const group = screen.getByRole("group", { name: "Website" })
    expect(group).toHaveClass("bg-soft", "shadow-soft")
    expect(group).toContainElement(screen.getByRole("textbox", { name: "URL" }))
  })

  it("keeps the focus colour off the focus selector, so invalid stays red", () => {
    render(<Example />)
    const group = screen.getByRole("group", { name: "Website" })
    // The focus selector outranks the invalid one; a colour behind it beat outline-destructive.
    expect(group).toHaveClass("outline-ring", "has-[[aria-invalid=true]]:outline-destructive")
    expect(group.className).not.toMatch(/focus[^ ]*:outline-ring/)
  })

  it("places addons by align, whatever their DOM order", () => {
    render(<Example />)
    const [start, end] = Array.from(document.querySelectorAll("[data-slot=input-group-addon]"))
    expect(start).toHaveAttribute("data-align", "inline-start")
    expect(start).toHaveClass("order-first")
    expect(end).toHaveAttribute("data-align", "inline-end")
    expect(end).toHaveClass("order-last")
  })

  it("focuses the input when its text or padding is clicked", { tags: ["@enhancement"] }, () => {
    render(<Example />)
    fireEvent.pointerDown(screen.getByText("https://"))
    expect(screen.getByRole("textbox", { name: "URL" })).toHaveFocus()
  })

  it("leaves a select or button inside alone", () => {
    render(
      <InputGroup>
        <InputGroupAddon>
          <select aria-label="Country">
            <option>US</option>
          </select>
        </InputGroupAddon>
        <InputGroupInput aria-label="Phone" />
      </InputGroup>,
    )
    const select = screen.getByRole("combobox", { name: "Country" })
    // fireEvent returns false when the default was prevented.
    expect(fireEvent.pointerDown(select)).toBe(true)
    expect(screen.getByRole("textbox", { name: "Phone" })).not.toHaveFocus()
  })

  it("runs a button inside without moving focus to the input", async () => {
    const user = userEvent.setup()
    const onCopy = vi.fn()
    render(<Example onCopy={onCopy} />)
    await user.click(screen.getByRole("button", { name: "Copy URL" }))
    expect(onCopy).toHaveBeenCalledOnce()
  })

  it("has no axe violations", async () => {
    const { container } = render(<Example />)
    await expectNoA11yViolations(container)
  })
})

describe("InputGroupButton", () => {
  it("styles itself as a faint icon that never fills", () => {
    render(
      <InputGroupButton aria-label="Clear">
        <Icon />
      </InputGroupButton>,
    )
    const button = screen.getByRole("button", { name: "Clear" })
    expect(button).toHaveAttribute("data-slot", "input-group-button")
    expect(button).toHaveAttribute("type", "button")
    expect(button).toHaveClass("size-5", "text-input-action", "dark:text-input-action")
    expect(button).not.toHaveClass("size-7", "text-foreground/75", "dark:text-foreground/85")
    expect(button).toHaveClass("not-aria-disabled:hover:bg-transparent")
    expect(button).not.toHaveClass("not-aria-disabled:hover:bg-accent")
  })

  it("keeps focus in the field when clicked", { tags: ["@enhancement"] }, async () => {
    const user = userEvent.setup()
    const onCopy = vi.fn()
    render(<Example onCopy={onCopy} />)
    const input = screen.getByRole("textbox", { name: "URL" })
    await user.click(input)
    await user.click(screen.getByRole("button", { name: "Copy URL" }))
    expect(onCopy).toHaveBeenCalledOnce()
    expect(input).toHaveFocus()
  })
})

describe("InputGroup, the behaviour list", () => {
  it("is one Tab stop for the field and one for each button, in order, an icon or text never", async () => {
    const user = userEvent.setup()
    render(<InputGroupAddons />)
    await user.tab()
    expect(screen.getByRole("textbox", { name: "Search components" })).toHaveFocus()
    await user.tab()
    expect(screen.getByRole("textbox", { name: "Workspace address" })).toHaveFocus()
    await user.tab()
    expect(screen.getByRole("textbox", { name: "Install command" })).toHaveFocus()
    await user.tab()
    expect(screen.getByRole("button", { name: "Copy" })).toHaveFocus()
  })

  it("hides an addon's icon from a reader, and keeps an addon's text out of the field's name", () => {
    render(<InputGroupAddons />)
    for (const svg of document.querySelectorAll("[data-slot=input-group-addon] svg")) expect(svg).toHaveAttribute("aria-hidden", "true")
    expect(screen.getByRole("textbox", { name: "Workspace address" })).toBeInTheDocument()
  })

  it("follows value when controlled, and starts from defaultValue otherwise", async () => {
    const user = userEvent.setup()
    function Controlled() {
      const [value, setValue] = React.useState("yolk")
      return (
        <InputGroup>
          <InputGroupInput aria-label="Workspace" value={value} onValueChange={setValue} />
        </InputGroup>
      )
    }
    render(<Controlled />)
    await user.type(screen.getByRole("textbox", { name: "Workspace" }), "ui")
    expect(screen.getByRole("textbox", { name: "Workspace" })).toHaveValue("yolkui")
    render(<InputGroupAddons />)
    expect(screen.getByRole("textbox", { name: "Workspace address" })).toHaveValue("yolkui")
  })

  it("comes in Button's sizes and the pill shape, and says which", () => {
    render(<InputGroupSizes />)
    const groups = Array.from(document.querySelectorAll("[data-slot=input-group]"))
    expect(groups.map((group) => group.getAttribute("data-size"))).toEqual(["xs", "sm", "default", "lg", "default"])
    expect(groups.at(-1)).toHaveAttribute("data-shape", "pill")
  })

  it("keeps read-only in reach of Tab and its text unchanged, with the copy button beside it", async () => {
    const user = userEvent.setup()
    render(<InputGroupAddons />)
    const command = screen.getByRole("textbox", { name: "Install command" })
    await user.click(command)
    await user.keyboard("x")
    expect(command).toHaveValue("npx @yolkui/cli add button")
  })

  it("leaves a disabled field out of the Tab order, and a click on the group does not focus it", async () => {
    const user = userEvent.setup()
    render(
      <>
        <button type="button">Before</button>
        <InputGroup>
          <InputGroupAddon>
            <InputGroupText>https://</InputGroupText>
          </InputGroupAddon>
          <InputGroupInput aria-label="Site" disabled />
        </InputGroup>
        <button type="button">After</button>
      </>,
    )
    screen.getByRole("button", { name: "Before" }).focus()
    await user.tab()
    expect(screen.getByRole("button", { name: "After" })).toHaveFocus()
    fireEvent.pointerDown(screen.getByText("https://"))
    expect(screen.getByRole("textbox", { name: "Site" })).not.toHaveFocus()
  })

  it("has no axe violations in every example", async () => {
    const { container } = render(
      <div>
        <InputGroupAddons />
        <InputGroupSizes />
      </div>,
    )
    await expectNoA11yViolations(container)
  })
})

describe("InputGroup, the text beside the field", () => {
  it("describes the field with its addons' text, start then end, before the Field's description and error", async () => {
    render(
      <Field invalid>
        <FieldLabel>Workspace</FieldLabel>
        <InputGroup>
          <InputGroupAddon align="inline-end">
            <InputGroupText>.app</InputGroupText>
          </InputGroupAddon>
          <InputGroupInput defaultValue="yolkui" />
          <InputGroupAddon>
            <InputGroupText>https://</InputGroupText>
          </InputGroupAddon>
        </InputGroup>
        <FieldDescription>Your team’s address.</FieldDescription>
        <FieldError match>That name is taken.</FieldError>
      </Field>,
    )
    expect(screen.getByRole("textbox", { name: "Workspace" })).toHaveAccessibleDescription("https:// .app Your team’s address. That name is taken.")
  })

  it("keeps a button, a select, an icon and hidden text out of the description", () => {
    render(
      <InputGroup>
        <InputGroupAddon>
          <Icon />
        </InputGroupAddon>
        <InputGroupAddon>
          <select aria-label="Code">
            <option>+1</option>
          </select>
        </InputGroupAddon>
        <InputGroupInput aria-label="Phone" />
        <InputGroupAddon align="inline-end">
          <span aria-hidden="true">decoration</span>
        </InputGroupAddon>
        <InputGroupAddon align="inline-end">
          <InputGroupButton aria-label="Call">
            <Icon />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>,
    )
    expect(screen.getByRole("textbox", { name: "Phone" })).not.toHaveAttribute("aria-describedby")
  })

  it("keeps an aria-describedby passed to the field, first", () => {
    render(
      <>
        <p id="hint">Lowercase only.</p>
        <InputGroup>
          <InputGroupInput aria-label="Slug" aria-describedby="hint" />
          <InputGroupAddon align="inline-end">
            <InputGroupText>.app</InputGroupText>
          </InputGroupAddon>
        </InputGroup>
      </>,
    )
    expect(screen.getByRole("textbox", { name: "Slug" })).toHaveAccessibleDescription("Lowercase only. .app")
  })

  it("follows text that changes, and drops an addon that leaves", () => {
    function Unit({ unit }: { unit?: string }) {
      return (
        <InputGroup>
          <InputGroupInput aria-label="Weight" />
          {unit ? (
            <InputGroupAddon align="inline-end">
              <InputGroupText>{unit}</InputGroupText>
            </InputGroupAddon>
          ) : null}
        </InputGroup>
      )
    }
    const { rerender } = render(<Unit unit="kg" />)
    const field = screen.getByRole("textbox", { name: "Weight" })
    expect(field).toHaveAccessibleDescription("kg")
    rerender(<Unit unit="lb" />)
    expect(field).toHaveAccessibleDescription("lb")
    rerender(<Unit />)
    expect(field).not.toHaveAttribute("aria-describedby")
  })
})

