import * as React from "react"
import { describe, expect, it } from "vitest"

import FieldDemo from "@/components/examples/field-demo"
import FieldHorizontal from "@/components/examples/field-horizontal"
import FieldValidation from "@/components/examples/field-validation"
import { listen } from "./screen-reader"

// FieldError is an alert. The virtual reader says it again on attribute changes Base
// UI makes, which real readers do not (Checkbox's reader test proves its text never
// changes), so these tests check what is said, not how many times.
const heard = (said: string[]) => said.filter((phrase) => !phrase.startsWith("assertive:"))
const alerts = (said: string[]) => [...new Set(said.filter((phrase) => phrase.startsWith("assertive:")))]

describe("Field, what a screen reader says", () => {
  it("reads the label as the control's name and the description after it, and an invalid one with its error", async () => {
    expect(
      heard(
        await listen(<FieldDemo />, async (user) => {
          await user.tab()
          await user.tab()
        }),
      ),
    ).toEqual([
      "textbox, Email, We only use it to send receipts., placeholder you@example.com",
      "textbox, Email, ada@yolkui, Enter a full address, like ada@yolkui.com., invalid",
    ])
  })

  it("names a control beside its label by htmlFor, with the FieldContent's description", async () => {
    expect(
      await listen(<FieldHorizontal />, async (user) => {
        await user.tab()
        await user.tab()
      }),
    ).toEqual(["checkbox, Weekly digest, not checked", "checkbox, Security alerts, New sign-ins and password changes, sent at once., checked"])
  })

  it("announces the message validate gives as the field loses focus, and says it with the field after", async () => {
    const said = await listen(<FieldValidation />, async (user) => {
      await user.tab()
      await user.keyboard("x")
      await user.tab()
      await new Promise((resolve) => setTimeout(resolve, 50))
      await user.tab({ shift: true })
    })
    expect(alerts(said)).toContain("assertive: Use 3 to 20 letters, numbers or dashes.")
    expect(heard(said).at(-1)).toBe("textbox, Username, x, Shown on your profile. Use 3 to 20 letters, numbers or dashes., invalid")
  })

  it("reads a form library's errors on the field, each once", async () => {
    const said = heard(
      await listen(<FieldValidation />, async (user) => {
        await user.tab()
        await user.tab()
      }),
    )
    // jsdom's reader has no role for a password field (real ones say "secure text field").
    expect(said[1]).toBe("New password, horse, Use at least 12 characters. Add a number.")
  })
})
