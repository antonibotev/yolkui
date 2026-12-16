import * as React from "react"
import { describe, expect, it } from "vitest"

import BreadcrumbDemo from "@/components/examples/breadcrumb-demo"
import BreadcrumbEllipsis from "@/components/examples/breadcrumb-ellipsis"
import { listen, readThrough } from "./screen-reader"

describe("Breadcrumb, what a screen reader says", () => {
  it("says the landmark, the list, each step as a link, the current page, and no separators", async () => {
    expect((await readThrough(<BreadcrumbDemo />)).filter((line) => line !== "status")).toMatchInlineSnapshot(`
      [
        "navigation, Breadcrumb",
        "list",
        "listitem, level 1, position 1, set size 4",
        "link, Home",
        "Home",
        "end of link, Home",
        "end of listitem, level 1, position 1, set size 4",
        "listitem, level 1, position 2, set size 4",
        "link, Projects",
        "Projects",
        "end of link, Projects",
        "end of listitem, level 1, position 2, set size 4",
        "listitem, level 1, position 3, set size 4",
        "link, Atlas",
        "Atlas",
        "end of link, Atlas",
        "end of listitem, level 1, position 3, set size 4",
        "listitem, level 1, position 4, set size 4",
        "link, Settings, current page, disabled",
        "Settings",
        "end of link, Settings, current page, disabled",
        "end of listitem, level 1, position 4, set size 4",
        "end of list",
        "end of navigation, Breadcrumb",
      ]
    `)
  })

  it("says each link on Tab, and the three dots as a menu button", async () => {
    expect(
      await listen(<BreadcrumbEllipsis />, async (user) => {
        await user.tab()
        await user.tab()
        await user.tab()
      }),
    ).toMatchInlineSnapshot(`
      [
        "link, Home",
        "button, Show hidden steps, not expanded, has popup menu",
        "link, Invoices",
      ]
    `)
  })
})
