import * as React from "react"
import { describe, expect, it } from "vitest"

import CollapsibleDemo from "@/components/examples/collapsible-demo"
import CollapsibleDisabled from "@/components/examples/collapsible-disabled"
import { readThrough } from "./screen-reader"

describe("Collapsible, what a screen reader says", () => {
  it("says the trigger as a collapsed button, and only the content that shows", async () => {
    expect(await readThrough(<CollapsibleDemo />)).toMatchInlineSnapshot(`
      [
        "heading, Installed packages, level 3",
        "button, Show all packages, not disabled, not expanded",
        "@base-ui/react",
        "status",
      ]
    `)
  })

  it("says a disabled trigger as disabled, with its reason", async () => {
    expect(await readThrough(<CollapsibleDisabled />)).toMatchInlineSnapshot(`
      [
        "status",
        "button, Audit log, Available on the Business plan, disabled, not expanded",
      ]
    `)
  })
})
