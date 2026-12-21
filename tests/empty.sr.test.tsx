import * as React from "react"
import { describe, expect, it } from "vitest"

import EmptyDemo from "@/components/examples/empty-demo"
import EmptyLoading from "@/components/examples/empty-loading"
import EmptyAvatar from "@/components/examples/empty-avatar"
import { readThrough } from "./screen-reader"

describe("Empty, what a screen reader says", () => {
  it("says the title as a heading, then the text, the actions and the link; never the icon", async () => {
    expect(await readThrough(<EmptyDemo />)).toMatchInlineSnapshot(`
      [
        "heading, No projects yet, level 3",
        "You have not created a project. Start with a new one or bring one in from a file.",
        "button, Create project, not disabled",
        "button, Import project, not disabled",
        "link, Learn more",
        "Learn more",
        "end of link, Learn more",
        "status",
      ]
    `)
  })

  it("says the loading title and text in a status, and the Cancel button outside it", async () => {
    expect(await readThrough(<EmptyLoading />)).toMatchInlineSnapshot(`
      [
        "status",
        "status",
        "Processing your request",
        "Please wait. Do not refresh the page.",
        "end of status",
        "button, Cancel, not disabled",
      ]
    `)
  })

  it("says an avatar by its person's name, before the heading", async () => {
    expect(await readThrough(<EmptyAvatar />)).toMatchInlineSnapshot(`
      [
        "status",
        "image, Ada Lovelace",
        "AL",
        "end of image, Ada Lovelace",
        "heading, Ada is offline, level 3",
        "She was last here two hours ago. Leave a message and she gets it when she is back.",
        "button, Leave a message, not disabled",
      ]
    `)
  })
})
