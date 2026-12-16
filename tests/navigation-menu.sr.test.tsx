import { act } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import NavigationMenuDemo from "@/components/examples/navigation-menu-demo"
import NavigationMenuDisabled from "@/components/examples/navigation-menu-disabled"
import NavigationMenuNested from "@/components/examples/navigation-menu-nested"
import { settle } from "./patterns/input"
import { listen, readThrough } from "./screen-reader"

type User = Parameters<Parameters<typeof listen>[1]>[0]

async function press(user: User, ...keys: string[]) {
  for (const key of keys) {
    await user.keyboard(key)
    // Twice: Tab into a panel lands on Base UI's focus guard, which passes focus on.
    await act(settle)
    await act(settle)
  }
}

describe("Navigation Menu, what a screen reader says", () => {
  it("reads the row as a named navigation list of buttons and links, the current page marked", async () => {
    // In jsdom a panel link's title and description run together ("AnalyticsSee…"):
    // no layout, so no space between the two spans; Chrome's tree has one
    // (e2e/navigation-menu.a11y.spec.ts).
    expect(await readThrough(<NavigationMenuDemo />)).toEqual([
      "navigation, Main",
      "list",
      "listitem, level 1, position 1, set size 4",
      "button, Product, not disabled, not expanded",
      "end of listitem, level 1, position 1, set size 4",
      "listitem, level 1, position 2, set size 4",
      "button, Solutions, not disabled, not expanded",
      "end of listitem, level 1, position 2, set size 4",
      "listitem, level 1, position 3, set size 4",
      "link, Pricing, current page",
      "end of listitem, level 1, position 3, set size 4",
      "listitem, level 1, position 4, set size 4",
      "link, Docs",
      "end of listitem, level 1, position 4, set size 4",
      "end of list",
      "end of navigation, Main",
    ])
  })

  it("says a trigger is collapsed, each link of its panel on Tab, and the trigger expanded, pointing at its panel, on the way back", async () => {
    const said = await listen(<NavigationMenuDemo />, async (user) => {
      await press(user, "{Tab}", "{Enter}", "{Tab}", "{Tab}", "{Shift>}{Tab}{/Shift}", "{Shift>}{Tab}{/Shift}")
    })
    expect(said).toEqual([
      "button, Product, not disabled, not expanded",
      "link, AnalyticsSee who visits and what they do.",
      "link, AutomationsRun the repeated work by itself.",
      "link, AnalyticsSee who visits and what they do.",
      "button, Product, 1 control, not disabled, expanded",
    ])
  })

  it("says the trigger collapsed when Escape in the panel brings focus back to it", async () => {
    const said = await listen(<NavigationMenuDemo />, async (user) => {
      await press(user, "{Tab}", "{Enter}", "{Tab}", "{Escape}")
    })
    expect(said).toEqual([
      "button, Product, not disabled, not expanded",
      "link, AnalyticsSee who visits and what they do.",
      "button, Product, not disabled, not expanded",
    ])
  })

  it("says a disabled trigger is disabled, and its tooltip's reason", async () => {
    const said = await listen(<NavigationMenuDisabled />, async (user) => {
      await press(user, "{Tab}", "{Tab}")
    })
    expect(said).toEqual([
      "link, Projects",
      "button, Reports, Available on the Business plan, disabled, not expanded",
    ])
  })

  it("says a second level's row is a button that expands, and its first link", async () => {
    const said = await listen(<NavigationMenuNested />, async (user) => {
      await press(user, "{Tab}", "{Enter}", "{Tab}", "{Tab}", "{Enter}", "{Tab}")
    })
    expect(said).toEqual([
      "button, Handbook, not disabled, not expanded",
      "link, Welcome",
      "button, Styling, not disabled, not expanded",
      "link, Tokens",
    ])
  })
})
