import * as React from "react"
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { Switch } from "@/components/ui/switch"
import { Field, FieldDescription, FieldError, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field"
import SwitchControlledExample from "@/components/examples/switch-controlled"
import SwitchInvalidExample from "@/components/examples/switch-invalid"
import SwitchReadOnlyExample from "@/components/examples/switch-readonly"
import SwitchSettingsExample from "@/components/examples/switch-settings"
import SwitchDisabledExample from "@/components/examples/switch-disabled"
import SwitchSizesExample from "@/components/examples/switch-sizes"
import { expectNoA11yViolations } from "./a11y"

function Labelled(props: React.ComponentProps<typeof Switch>) {
  return (
    <Field>
      <FieldLabel>
        <Switch {...props} />
        Focus mode
      </FieldLabel>
      <FieldDescription>Mutes every notification.</FieldDescription>
    </Field>
  )
}

describe("Switch", () => {
  it("is a switch named by its label and described by the description", () => {
    render(<Labelled />)
    const control = screen.getByRole("switch", { name: "Focus mode" })
    expect(control).toHaveAccessibleDescription("Mutes every notification.")
    expect(control).toHaveAttribute("aria-checked", "false")
    expect(control).toHaveAttribute("data-size", "default")
  })

  it("toggles on a click, on its label and with Space", async () => {
    const user = userEvent.setup()
    const onCheckedChange = vi.fn()
    render(<Labelled onCheckedChange={onCheckedChange} />)
    const control = screen.getByRole("switch")
    await user.click(control)
    expect(control).toHaveAttribute("aria-checked", "true")
    expect(control).toHaveAttribute("data-checked")
    await user.click(screen.getByText("Focus mode"))
    expect(control).toHaveAttribute("aria-checked", "false")
    control.focus()
    await user.keyboard(" ")
    expect(control).toHaveAttribute("aria-checked", "true")
    expect(onCheckedChange).toHaveBeenCalledTimes(3)
  })

  it("stays focusable when disabled, and never changes", { tags: ["@enhancement"] }, async () => {
    const user = userEvent.setup()
    const onCheckedChange = vi.fn()
    render(<Labelled disabled onCheckedChange={onCheckedChange} />)
    const control = screen.getByRole("switch")
    expect(control).toHaveAttribute("aria-disabled", "true")
    await user.tab()
    expect(control).toHaveFocus()
    await user.keyboard(" ")
    await user.click(control)
    await user.click(screen.getByText("Focus mode"))
    expect(control).toHaveAttribute("aria-checked", "false")
    expect(onCheckedChange).not.toHaveBeenCalled()
  })

  it("submits its value with a form while on, and nothing when off or disabled", async () => {
    const user = userEvent.setup()
    const { container } = render(
      <form>
        <Labelled name="focus" value="on" />
        <Switch aria-label="Locked" name="locked" defaultChecked disabled />
      </form>,
    )
    const form = container.querySelector("form")!
    expect(new FormData(form).get("focus")).toBeNull()
    await user.click(screen.getByRole("switch", { name: "Focus mode" }))
    expect(new FormData(form).get("focus")).toBe("on")
    expect(new FormData(form).get("locked")).toBeNull()
  })

  it("read-only never changes, is submitted, and drops the pointer", async () => {
    const user = userEvent.setup()
    const onCheckedChange = vi.fn()
    const { container } = render(
      <form>
        <Labelled name="focus" value="on" defaultChecked readOnly onCheckedChange={onCheckedChange} />
      </form>,
    )
    const control = screen.getByRole("switch")
    expect(control).toHaveAttribute("aria-readonly", "true")
    expect(control).toHaveAttribute("data-readonly")
    expect(control).not.toHaveAttribute("aria-disabled")
    await user.click(control)
    await user.click(screen.getByText("Focus mode"))
    control.focus()
    await user.keyboard(" ")
    expect(control).toHaveAttribute("aria-checked", "true")
    expect(onCheckedChange).not.toHaveBeenCalled()
    expect(new FormData(container.querySelector("form")!).get("focus")).toBe("on")
    expect(control.className).toContain("data-readonly:not-data-disabled:cursor-default")
  })

  it("is invalid inside an invalid Field", () => {
    render(
      <Field invalid>
        <FieldLabel>
          <Switch />
          Automatic backups
        </FieldLabel>
        <FieldError match>Turn on backups.</FieldError>
      </Field>,
    )
    const control = screen.getByRole("switch", { name: "Automatic backups" })
    expect(control).toHaveAttribute("aria-invalid", "true")
    expect(control).toHaveAccessibleDescription("Turn on backups.")
  })

  it("a label beside it in a settings row names it, and the description describes it", () => {
    render(<SwitchSettingsExample />)
    const control = screen.getByRole("switch", { name: "Security alerts" })
    expect(control).toHaveAttribute("aria-checked", "true")
    expect(control).toHaveAccessibleDescription("A sign-in from a new device or a changed password.")
  })

  it("exposes its size", () => {
    render(<SwitchSizesExample />)
    expect(screen.getByRole("switch", { name: "Bluetooth" })).toHaveAttribute("data-size", "sm")
  })

  it("warns in development when nothing names it", { tags: ["@enhancement"] }, async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    render(<Switch />)
    await waitFor(() => expect(warn).toHaveBeenCalledWith(expect.stringContaining("YolkUI Switch: it has no name"), expect.anything()))
    warn.mockRestore()
  })

  it("stays quiet for every way of naming it", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    render(
      <div>
        <Labelled />
        <Switch aria-label="Dark mode" />
        <span id="wifi">Wi-Fi</span>
        <Switch aria-labelledby="wifi" />
        <SwitchSettingsExample />
        <SwitchDisabledExample />
      </div>,
    )
    await new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve, 0)))
    expect(warn).not.toHaveBeenCalledWith(expect.stringContaining("YolkUI Switch"), expect.anything())
    warn.mockRestore()
  })

  it("still hands the caller's ref the switch", () => {
    const ref = React.createRef<HTMLElement>()
    render(<Switch ref={ref as React.Ref<HTMLButtonElement>} aria-label="Row" />)
    expect(ref.current).toBe(screen.getByRole("switch"))
  })

  it("has no accessibility violations off, on, disabled, invalid, read-only and in a settings list", async () => {
    const { container } = render(
      <div>
        <Labelled />
        <Labelled defaultChecked disabled />
        <SwitchSettingsExample />
        <SwitchSizesExample />
        <SwitchDisabledExample />
        <SwitchInvalidExample />
        <SwitchReadOnlyExample />
      </div>,
    )
    await expectNoA11yViolations(container)
  })
})

describe("Switch, the WAI-ARIA pattern and its props", () => {
  it("toggles with Enter too, the pattern's optional key", async () => {
    const user = userEvent.setup()
    render(<Labelled />)
    screen.getByRole("switch").focus()
    await user.keyboard("{Enter}")
    expect(screen.getByRole("switch")).toHaveAttribute("aria-checked", "true")
  })

  it("says aria-checked true when on and false when off", () => {
    render(
      <div>
        <Switch aria-label="On" defaultChecked />
        <Switch aria-label="Off" />
      </div>,
    )
    expect(screen.getByRole("switch", { name: "On" })).toHaveAttribute("aria-checked", "true")
    expect(screen.getByRole("switch", { name: "Off" })).toHaveAttribute("aria-checked", "false")
  })

  it("takes its name from aria-label, or from visible text through aria-labelledby", () => {
    render(
      <div>
        <Switch aria-label="Dark mode" />
        <span id="sync">Sync</span>
        <Switch aria-labelledby="sync" />
      </div>,
    )
    expect(screen.getByRole("switch", { name: "Dark mode" })).toBeInTheDocument()
    expect(screen.getByRole("switch", { name: "Sync" })).toHaveAttribute("aria-labelledby", "sync")
  })

  it("is a span with role switch and aria-checked, its checkbox input hidden from readers", () => {
    const { container } = render(<Labelled name="focus" />)
    const control = screen.getByRole("switch")
    expect(control.tagName).toBe("SPAN")
    const input = container.querySelector("input[type=checkbox]")!
    expect(input).toHaveAttribute("aria-hidden", "true")
  })

  it("a set of switches in a FieldSet is a group named by its legend", () => {
    render(
      <FieldSet>
        <FieldLegend>Notifications</FieldLegend>
        <Field>
          <FieldLabel>
            <Switch name="email" />
            Email
          </FieldLabel>
        </Field>
        <Field>
          <FieldLabel>
            <Switch name="push" />
            Push
          </FieldLabel>
        </Field>
      </FieldSet>,
    )
    const group = screen.getByRole("group", { name: "Notifications" })
    expect(group.tagName).toBe("FIELDSET")
    expect(group).toContainElement(screen.getByRole("switch", { name: "Email" }))
  })

  it("follows checked when controlled, and its description follows it", async () => {
    const user = userEvent.setup()
    render(<SwitchControlledExample />)
    const control = screen.getByRole("switch", { name: "Auto-save" })
    expect(control).toHaveAccessibleDescription("Changes are saved as you type.")
    await user.click(control)
    expect(control).toHaveAttribute("aria-checked", "false")
    expect(control).toHaveAccessibleDescription("Save with Command S when you are ready.")
  })

  it("is one Tab stop each, in the order of the page", async () => {
    const user = userEvent.setup()
    render(<SwitchSizesExample />)
    await user.tab()
    expect(screen.getByRole("switch", { name: "Wi-Fi" })).toHaveFocus()
    await user.tab()
    expect(screen.getByRole("switch", { name: "Bluetooth" })).toHaveFocus()
  })

  it("marks a required switch's input required, and an invalid Field's switch invalid with the error as its description", () => {
    const { container } = render(<SwitchInvalidExample />)
    const control = screen.getByRole("switch", { name: "Automatic backups" })
    expect(control).toHaveAttribute("aria-invalid", "true")
    expect(control).toHaveAccessibleDescription("Turn on backups to publish this workspace.")
    expect(container.querySelector("input[name=backups]")).toBeRequired()
  })

  it("submits uncheckedValue while off", async () => {
    const user = userEvent.setup()
    const { container } = render(
      <form>
        <Labelled name="focus" value="on" uncheckedValue="off" />
      </form>,
    )
    const form = container.querySelector("form")!
    expect(new FormData(form).get("focus")).toBe("off")
    await user.click(screen.getByRole("switch"))
    expect(new FormData(form).get("focus")).toBe("on")
  })

  it("hands the caller's inputRef the hidden input", () => {
    const inputRef = React.createRef<HTMLInputElement>()
    render(<Switch aria-label="Row" name="row" inputRef={inputRef} />)
    expect(inputRef.current).toHaveAttribute("name", "row")
  })

  it("says why it is disabled through its Tooltip, as its description, on keyboard focus", { tags: ["@enhancement"] }, async () => {
    const user = userEvent.setup()
    render(<SwitchDisabledExample />)
    await user.tab()
    const control = screen.getByRole("switch", { name: "Audit log" })
    expect(control).toHaveFocus()
    await waitFor(() => expect(control).toHaveAccessibleDescription("Available on the Business plan"))
  })

  it("read-only says so, keeps its value through Space and Enter, and says who controls it", async () => {
    const user = userEvent.setup()
    render(<SwitchReadOnlyExample />)
    const control = screen.getByRole("switch", { name: "Two-factor authentication" })
    expect(control).toHaveAttribute("aria-readonly", "true")
    expect(control).toHaveAccessibleDescription("Required by your organization. An admin can turn it off.")
    control.focus()
    await user.keyboard(" ")
    await user.keyboard("{Enter}")
    expect(control).toHaveAttribute("aria-checked", "true")
  })
})

