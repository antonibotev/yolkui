import { describe, expect, it } from "vitest"

import BarListLinks from "@/components/examples/bar-list-links"
import { readThrough } from "./screen-reader"

describe("Bar List, what a screen reader says", () => {
  it("says a named list, each link with its number after it", async () => {
    const lines = await readThrough(<BarListLinks />)
    expect(lines).toContain("list, Revenue by country")
    expect(lines.slice(lines.indexOf("link, Germany"), lines.indexOf("$21.4K") + 1)).toEqual(expect.arrayContaining(["link, Germany", "$21.4K"]))
  })
})
