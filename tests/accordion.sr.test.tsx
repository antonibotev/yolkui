import * as React from "react"
import { describe, expect, it } from "vitest"

import AccordionDemo from "@/components/examples/accordion-demo"
import AccordionDisabled from "@/components/examples/accordion-disabled"
import AccordionFind from "@/components/examples/accordion-find"
import AccordionMultiple from "@/components/examples/accordion-multiple"
import { listen, readThrough } from "./screen-reader"

describe("Accordion, what a screen reader says", () => {
  it("reads each heading, its button and whether it is open, then the open section named by its heading", async () => {
    expect(await readThrough(<AccordionDemo />)).toEqual([
      "heading, How long does shipping take?, level 3",
      "button, How long does shipping take?, 1 control, not disabled, expanded",
      "end of heading, How long does shipping take?, level 3",
      "region, How long does shipping take?",
      "Orders leave our warehouse the next working day and arrive in three to five working days.",
      "end of region, How long does shipping take?",
      "heading, What is your return policy?, level 3",
      "button, What is your return policy?, not disabled, not expanded",
      "end of heading, What is your return policy?, level 3",
      "heading, How do I reach support?, level 3",
      "button, How do I reach support?, not disabled, not expanded",
      "end of heading, How do I reach support?, level 3",
    ])
  })

  it("says a disabled heading is disabled, with its reason, and Tab still reaches it", async () => {
    expect(await listen(<AccordionDisabled />, async (user) => {
      for (let i = 0; i < 3; i++) await user.tab()
    })).toEqual([
      "button, Plan and billing, not disabled, not expanded",
      "button, Single sign-on, Available on the Business plan, disabled, not expanded",
      "button, Export data, not disabled, not expanded",
    ])
  })

  it("names every open section after its heading with multiple", async () => {
    const said = await readThrough(<AccordionMultiple />)
    expect(said.filter((phrase) => phrase.startsWith("region,"))).toEqual(["region, Email and push", "region, Privacy"])
  })

  it("reads nothing of a section that is closed until found", async () => {
    const said = await readThrough(<AccordionFind />)
    expect(said.some((phrase) => phrase.startsWith("region,"))).toBe(false)
    expect(said).toContain("button, Can I exchange an item?, 1 control, not disabled, not expanded")
  })
})
