import * as React from "react"
import { describe, expect, it } from "vitest"

import TabsDemo from "@/components/examples/tabs-demo"
import TabsDisabled from "@/components/examples/tabs-disabled"
import { listen, readThrough } from "./screen-reader"

describe("Tabs, what a screen reader says", () => {
  it("says the tab list's name, each tab with its place and whether it is selected, then the open panel", async () => {
    expect((await readThrough(<TabsDemo />)).filter((line) => line !== "status")).toMatchInlineSnapshot(`
      [
        "tablist, Settings, orientated horizontally",
        "tab, Account, selected, 1 control, not disabled, position 1, set size 3",
        "tab, Password, not selected, not disabled, position 2, set size 3",
        "tab, Billing, not selected, not disabled, position 3, set size 3",
        "end of tablist, Settings, orientated horizontally",
        "tabpanel, Account",
        "Your name and email, as your team sees them.",
        "end of tabpanel, Account",
      ]
    `)
  })

  it("says the newly opened tab as the arrows move, and the panel's name on Tab", async () => {
    expect(
      await listen(<TabsDemo />, async (user) => {
        await user.tab()
        await user.keyboard("{ArrowRight}")
        await user.tab()
      }),
    ).toMatchInlineSnapshot(`
      [
        "tab, Account, selected, 1 control, not disabled, position 1, set size 3",
        "tab, Password, selected, 1 control, not disabled, position 2, set size 3",
        "tabpanel, Password",
      ]
    `)
  })

  it("says a disabled tab is disabled, with its reason, and not selected", async () => {
    const spoken = await listen(<TabsDisabled />, async (user) => {
      await user.tab()
      await user.keyboard("{ArrowRight}")
    })
    expect(spoken.at(-1)).toMatchInlineSnapshot(`"tab, Audit log, Available on the Business plan, not selected, disabled, position 2, set size 3"`)
  })
})
