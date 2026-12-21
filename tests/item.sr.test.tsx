import * as React from "react"
import { describe, expect, it } from "vitest"

import ItemGroup from "@/components/examples/item-group"
import ItemLink from "@/components/examples/item-link"
import ItemDemo from "@/components/examples/item-demo"
import { readThrough } from "./screen-reader"

describe("Item, what a screen reader says", () => {
  it("says a group as a named list, each row a list item with its text and its button", async () => {
    expect(await readThrough(<ItemGroup />)).toMatchInlineSnapshot(`
      [
        "list, People you can invite",
        "listitem, level 1, position 1, set size 3",
        "Ada Lovelace",
        "paragraph",
        "ada@example.com",
        "end of paragraph",
        "button, Invite Ada Lovelace, not disabled",
        "end of listitem, level 1, position 1, set size 3",
        "listitem, level 1, position 2, set size 3",
        "Grace Hopper",
        "paragraph",
        "grace@example.com",
        "end of paragraph",
        "button, Invite Grace Hopper, not disabled",
        "end of listitem, level 1, position 2, set size 3",
        "listitem, level 1, position 3, set size 3",
        "Alan Kay",
        "paragraph",
        "alan@example.com",
        "end of paragraph",
        "button, Invite Alan Kay, not disabled",
        "end of listitem, level 1, position 3, set size 3",
        "end of list, People you can invite",
        "status",
      ]
    `)
  })

  it("says a link row by its title and description, and that a link opens a new tab", async () => {
    expect(await readThrough(<ItemLink />)).toMatchInlineSnapshot(`
      [
        "status",
        "link, Visit the documentation Learn how to install and use each component.",
        "Visit the documentation",
        "paragraph",
        "Learn how to install and use each component.",
        "end of paragraph",
        "end of link, Visit the documentation Learn how to install and use each component.",
        "link, Base UI (opens in a new tab) The primitives under every component.",
        "Base UI",
        "(opens in a new tab)",
        "paragraph",
        "The primitives under every component.",
        "end of paragraph",
        "end of link, Base UI (opens in a new tab) The primitives under every component.",
      ]
    `)
  })

  it("says a row's title, its description and its action", async () => {
    expect(await readThrough(<ItemDemo />)).toMatchInlineSnapshot(`
      [
        "status",
        "Two-factor authentication",
        "paragraph",
        "Confirm each sign-in with a code from your phone.",
        "end of paragraph",
        "button, Turn on, not disabled",
        "link, Your profile is verified",
        "Your profile is verified",
        "end of link, Your profile is verified",
      ]
    `)
  })
})
