import * as React from "react"
import { describe, expect, it } from "vitest"

import PaginationDemo from "@/components/examples/pagination-demo"
import PaginationParts from "@/components/examples/pagination-parts"
import { listen, readThrough } from "./screen-reader"

describe("Pagination, what a screen reader says", () => {
  it("says the landmark, Previous, each page by number with the current one marked, and Next; never the dots", async () => {
    // jsdom has no stylesheet, so the row for a wide screen and the one for a phone are
    // both read; in a browser one of them is display: none (e2e/pagination.spec.ts).
    const said = (await readThrough(<PaginationDemo />)).filter((line) => /^(navigation|button|link)/.test(line))
    expect(said).toMatchInlineSnapshot(`
      [
        "navigation, Pagination",
        "button, Go to previous page",
        "button, Page 1",
        "button, Page 9",
        "button, Page 10, current page",
        "button, Page 11",
        "button, Page 20",
        "button, Page 1",
        "button, Page 10, current page",
        "button, Page 20",
        "button, Go to next page",
      ]
    `)
  })

  it("says a disabled Previous is disabled, and the current page as current, on Tab", async () => {
    expect(
      await listen(<PaginationParts />, async (user) => {
        await user.tab()
        await user.tab()
      }),
    ).toMatchInlineSnapshot(`
      [
        "link, Go to previous page, disabled",
        "link, 1, current page",
      ]
    `)
  })

  it("says a page chosen with Enter as the current page when focus comes back to it", async () => {
    const spoken = await listen(<PaginationDemo />, async (user) => {
      for (let i = 0; i < 5; i++) await user.tab()
      await user.keyboard("{Enter}")
      await user.tab()
      await user.tab({ shift: true })
    })
    expect(spoken.slice(4)).toMatchInlineSnapshot(`
      [
        "button, Page 11",
        "button, Page 12",
        "button, Page 11, current page",
      ]
    `)
  })

})
