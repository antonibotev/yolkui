import * as React from "react"
import { describe, expect, it } from "vitest"

import LabelCheckbox from "@/components/examples/label-checkbox"
import LabelDemo from "@/components/examples/label-demo"
import { listen, readThrough } from "./screen-reader"

describe("Label, what a screen reader says", () => {
  it("reads each radio by the Label after it, and says a disabled one is disabled", async () => {
    const said = await readThrough(<LabelDemo />)
    expect(said.filter((phrase) => phrase.startsWith("radio,"))).toEqual([
      "radio, Always light, checked, position 1, set size 3",
      "radio, Always dark, not checked, position 2, set size 3",
      "radio, Match the system, not checked, disabled, position 3, set size 3",
    ])
  })

  it("names each Checkbox by its Label on Tab, a disabled one too", async () => {
    expect(
      await listen(<LabelCheckbox />, async (user) => {
        await user.tab()
        await user.tab()
      }),
    ).toEqual(["checkbox, Accept the terms, checked", "checkbox, Join the beta, not checked, disabled"])
  })
})
