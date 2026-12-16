import * as React from "react"
import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import RadioGroupDemo from "@/components/examples/radio-group-demo"
import RadioGroupDescriptions from "@/components/examples/radio-group-descriptions"
import RadioGroupDisabled from "@/components/examples/radio-group-disabled"
import RadioGroupInvalid from "@/components/examples/radio-group-invalid"
import RadioGroupReadOnly from "@/components/examples/radio-group-read-only"
import { listen, readThrough } from "./screen-reader"

// The virtual reader takes FieldError (role alert) for an assertive live region and
// reads it again on attributes Base UI sets on it; real readers do not (Checkbox's
// reader test proves its text never changes). Those lines are left out here.
const heard = (said: string[]) => said.filter((phrase) => !phrase.startsWith("assertive:"))

describe("Radio Group, what a screen reader says", () => {
  it("reads one radiogroup by its legend, each radio with its state and its place in the set", async () => {
    expect(await readThrough(<RadioGroupDemo />)).toEqual([
      "radiogroup, Delivery, orientated vertically",
      "Delivery",
      "radio, Standard, checked, position 1, set size 3",
      "Standard",
      "radio, Express, not checked, position 2, set size 3",
      "Express",
      "radio, Overnight, not checked, position 3, set size 3",
      "Overnight",
      "end of radiogroup, Delivery, orientated vertically",
    ])
  })

  it("says each radio the arrows check", async () => {
    expect(
      await listen(<RadioGroupDemo />, async (user) => {
        await user.tab()
        await user.keyboard("{ArrowDown}")
        await user.keyboard("{ArrowDown}")
      }),
    ).toEqual([
      "radio, Standard, checked, position 1, set size 3",
      "radio, Express, checked, position 2, set size 3",
      "radio, Overnight, checked, position 3, set size 3",
    ])
  })

  it("reads a radio's description after its name", async () => {
    expect(await listen(<RadioGroupDescriptions />, (user) => user.tab())).toEqual([
      "radio, Pro, Unlimited projects and up to ten seats, billed monthly., checked, position 2, set size 2",
    ])
  })

  it("says a disabled radio is disabled, with its reason, and never checks it", async () => {
    expect(
      await listen(<RadioGroupDisabled />, async (user) => {
        await user.tab()
        await user.keyboard("{ArrowDown}")
        await user.keyboard("{ArrowDown}")
      }),
    ).toEqual([
      "radio, Europe (Frankfurt), checked, position 1, set size 3",
      "radio, United States (Virginia), checked, position 2, set size 3",
      "radio, Asia (Tokyo), Opens in December, not checked, disabled, position 3, set size 3",
    ])
  })

  it("reads the error as each radio's description, and the group as invalid and required", async () => {
    expect(heard(await listen(<RadioGroupInvalid />, (user) => user.tab()))).toEqual([
      "radio, Email, Choose how we should reach you., not checked, position 1, set size 2",
    ])
    expect((await readThrough(<RadioGroupInvalid />))[0]).toBe("radiogroup, Contact me by, invalid, orientated vertically, required")
    // The virtual reader leaves aria-invalid out for a radio (VoiceOver says "invalid
    // data"); the attribute is there.
    render(<RadioGroupInvalid />)
    expect(screen.getAllByRole("radio")[0]).toHaveAttribute("aria-invalid", "true")
  })

  it("says a read-only group is read only, with who controls it", async () => {
    const said = await readThrough(<RadioGroupReadOnly />)
    expect(said[0]).toBe("radiogroup, Billing, orientated vertically, read only")
    expect(said).toContain("radio, Yearly, Set by your organization. Ask an admin to change it., checked, position 2, set size 2")
  })
})
