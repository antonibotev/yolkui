import * as React from "react"
import { describe, expect, it } from "vitest"

import SpinnerDemo from "@/components/examples/spinner-demo"
import SpinnerButton from "@/components/examples/spinner-button"
import SpinnerAlone from "@/components/examples/spinner-alone"
import { readThrough } from "./screen-reader"

describe("Spinner, what a screen reader says", () => {
  it("says the words beside a spinner once, in their status, not the spinner too", async () => {
    expect(await readThrough(<SpinnerDemo />)).toMatchInlineSnapshot(`
      [
        "status",
        "Processing payment…",
        "end of status",
      ]
    `)
  })

  it("says a loading button as busy, with no second spinner", async () => {
    expect(await readThrough(<SpinnerButton />)).toMatchInlineSnapshot(`
      [
        "button, Save changes, not disabled",
        "button, Refresh, busy, disabled",
        "status",
      ]
    `)
  })

  it("says a spinner on its own by its label", async () => {
    expect(await readThrough(<SpinnerAlone />)).toMatchInlineSnapshot(`
      [
        "status",
        "status, Loading comments",
      ]
    `)
  })
})
