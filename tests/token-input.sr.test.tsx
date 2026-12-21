import * as React from "react"
import { describe, expect, it } from "vitest"

import TokenInputDemo from "@/components/examples/token-input-demo"
import TokenInputMax from "@/components/examples/token-input-max"
import TokenInputDisabled from "@/components/examples/token-input-disabled"
import { readThrough } from "./screen-reader"

describe("Token Input, what a screen reader says", () => {
  it("says the tokens as a list, each with its Remove button, before the field", async () => {
    expect(await readThrough(<TokenInputDemo />)).toMatchInlineSnapshot(`
      [
        "list",
        "listitem, level 1, position 1, set size 2",
        "design",
        "button, Remove design",
        "end of listitem, level 1, position 1, set size 2",
        "listitem, level 1, position 2, set size 2",
        "react",
        "button, Remove react",
        "end of listitem, level 1, position 2, set size 2",
        "end of list",
        "textbox, Tags, placeholder Add a tag",
        "status",
      ]
    `)
  })

  it("says a field in a Field by its label", async () => {
    expect(await readThrough(<TokenInputMax />)).toMatchInlineSnapshot(`
      [
        "Interests",
        "list",
        "listitem, level 1, position 1, set size 2",
        "travel",
        "button, Remove travel",
        "end of listitem, level 1, position 1, set size 2",
        "listitem, level 1, position 2, set size 2",
        "food",
        "button, Remove food",
        "end of listitem, level 1, position 2, set size 2",
        "end of list",
        "textbox, Interests, 2 of 3 chosen., placeholder Add an interest",
        "status",
        "paragraph",
        "2",
        "of 3 chosen.",
        "end of paragraph",
      ]
    `)
  })

  it("says the tokens of a disabled field with no Remove buttons", async () => {
    expect(await readThrough(<TokenInputDisabled />)).toMatchInlineSnapshot(`
      [
        "Labels",
        "list",
        "listitem, level 1, position 1, set size 2",
        "bug",
        "end of listitem, level 1, position 1, set size 2",
        "listitem, level 1, position 2, set size 2",
        "billing",
        "end of listitem, level 1, position 2, set size 2",
        "end of list",
        "textbox, Labels, Only an admin can change labels., disabled",
        "status",
        "paragraph",
        "Only an admin can change labels.",
        "end of paragraph",
        "Reviewers",
        "list",
        "listitem, level 1, position 1, set size 2",
        "Grace",
        "end of listitem, level 1, position 1, set size 2",
        "listitem, level 1, position 2, set size 2",
        "Alan",
        "end of listitem, level 1, position 2, set size 2",
        "end of list",
        "textbox, Reviewers, The team lead sets the reviewers., read only",
        "status",
        "paragraph",
        "The team lead sets the reviewers.",
        "end of paragraph",
      ]
    `)
  })
})
