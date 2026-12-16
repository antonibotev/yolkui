import * as React from "react"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import LabelCheckbox from "@/components/examples/label-checkbox"
import LabelDemo from "@/components/examples/label-demo"
import { expectNoA11yViolations } from "./a11y"

// Label's behaviour list: a native label (no WAI-ARIA pattern) and our design
// decisions for it. The cursor, the fade and the hover it lights on a control
// are measured in e2e/label.spec.ts.

describe("Label", () => {
  it("is a label element that names the control its htmlFor points at", () => {
    render(
      <>
        <Input id="city" />
        <Label htmlFor="city">City</Label>
      </>,
    )
    expect(screen.getByText("City").tagName).toBe("LABEL")
    expect(screen.getByRole("textbox", { name: "City" })).toBeInTheDocument()
  })

  it("names a control it wraps", () => {
    render(
      <Label>
        <Switch />
        Wi-Fi
      </Label>,
    )
    expect(screen.getByRole("switch", { name: "Wi-Fi" })).toBeInTheDocument()
  })

  it("focuses a text field when clicked", async () => {
    const user = userEvent.setup()
    render(
      <>
        <Label htmlFor="city">City</Label>
        <Input id="city" />
      </>,
    )
    await user.click(screen.getByText("City"))
    expect(screen.getByRole("textbox", { name: "City" })).toHaveFocus()
  })

  it("toggles a Checkbox and picks a radio when clicked", async () => {
    const user = userEvent.setup()
    render(
      <div>
        <LabelCheckbox />
        <LabelDemo />
      </div>,
    )
    await user.click(screen.getByText("Accept the terms"))
    expect(screen.getByRole("checkbox", { name: "Accept the terms" })).toHaveAttribute("aria-checked", "false")
    await user.click(screen.getByText("Always dark"))
    expect(screen.getByRole("radio", { name: "Always dark" })).toHaveAttribute("aria-checked", "true")
  })

  it("changes nothing when its control is disabled", async () => {
    const user = userEvent.setup()
    render(
      <div>
        <LabelCheckbox />
        <LabelDemo />
      </div>,
    )
    await user.click(screen.getByText("Join the beta"))
    expect(screen.getByRole("checkbox", { name: "Join the beta" })).toHaveAttribute("aria-checked", "false")
    await user.click(screen.getByText("Match the system"))
    expect(screen.getByRole("radio", { name: "Match the system" })).toHaveAttribute("aria-checked", "false")
  })

  it("sits after its control, so the control can read its hover as a sibling", { tags: ["@enhancement"] }, () => {
    render(
      <div>
        <Checkbox id="terms" />
        <Label htmlFor="terms">Terms</Label>
      </div>,
    )
    const label = screen.getByText("Terms")
    expect(label).toHaveAttribute("data-slot", "label")
    expect(screen.getByRole("checkbox").parentElement).toContainElement(label)
  })

  it("has no axe violations in its examples", async () => {
    const { container } = render(
      <div>
        <LabelDemo />
        <LabelCheckbox />
      </div>,
    )
    await expectNoA11yViolations(container)
  })
})
