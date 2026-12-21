import * as React from "react"
import { describe, expect, it } from "vitest"

import InputOtpDemo from "@/components/examples/input-otp-demo"
import InputOtpForm from "@/components/examples/input-otp-form"
import { readThrough } from "./screen-reader"

describe("Input Otp, what a screen reader says", () => {
  it("says the group by its label and description, the first box by the label and the rest by their place", async () => {
    expect(await readThrough(<InputOtpDemo />)).toMatchInlineSnapshot(`
      [
        "Verification code",
        "group, Verification code, Enter the 6 digits we sent to your phone.",
        "textbox, Verification code",
        "textbox, Character 2 of 6",
        "textbox, Character 3 of 6",
        "textbox, Character 4 of 6",
        "textbox, Character 5 of 6",
        "textbox, Character 6 of 6",
        "end of group, Verification code, Enter the 6 digits we sent to your phone.",
        "paragraph",
        "Enter the 6 digits we sent to your phone.",
        "end of paragraph",
      ]
    `)
  })

  it("says each box as required in a form", async () => {
    expect(await readThrough(<InputOtpForm />)).toMatchInlineSnapshot(`
      [
        "form",
        "Verification code",
        "group, Verification code, We sent it to the number ending in 42.",
        "textbox, Verification code, required",
        "textbox, Character 2 of 6, required",
        "textbox, Character 3 of 6, required",
        "textbox, Character 4 of 6, required",
        "textbox, Character 5 of 6, required",
        "textbox, Character 6 of 6, required",
        "end of group, Verification code, We sent it to the number ending in 42.",
        "paragraph",
        "We sent it to the number ending in 42.",
        "end of paragraph",
        "button, Verify, not disabled",
        "status",
        "end of form",
        "status",
      ]
    `)
  })
})
