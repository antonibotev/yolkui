import * as React from "react"
import { describe, expect, it } from "vitest"

import TextareaDemo from "@/components/examples/textarea-demo"
import TextareaRows from "@/components/examples/textarea-rows"
import TextareaStates from "@/components/examples/textarea-states"
import { listen, readThrough } from "./screen-reader"

// The virtual reader takes FieldError (role alert) for an assertive live region and
// reads it again on attributes Base UI sets on it; real readers do not (Checkbox's
// reader test proves its text never changes). Those lines are left out here.
const heard = (said: string[]) => said.filter((phrase) => !phrase.startsWith("assertive:"))

describe("Textarea, what a screen reader says", () => {
  it("reads the field by its label, then its text inside it", async () => {
    expect(await readThrough(<TextareaDemo />)).toEqual([
      "Notes",
      "textbox, Notes",
      "Ship the Input next, then Avatar and Card.",
      "end of textbox, Notes",
    ])
  })

  it("says invalid with the error, read only with who set it, and Tab passes over a disabled field", async () => {
    expect(
      heard(
        await listen(<TextareaStates />, async (user) => {
          for (let i = 0; i < 3; i++) await user.tab()
        }),
      ),
    ).toEqual(["textbox, Message, Write at least 20 characters., invalid", "textbox, Terms, Set by your administrator., read only"])
  })

  it("reads the placeholder of an empty field", async () => {
    expect(await listen(<TextareaRows />, (user) => user.tab())).toEqual(["textbox, Release notes, placeholder What changed, and why it matters."])
  })
})
