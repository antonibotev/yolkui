import * as React from "react"
import { describe, expect, it } from "vitest"

import ButtonGroupDemo from "@/components/examples/button-group-demo"
import ButtonGroupSeparatorExample from "@/components/examples/button-group-separator"
import { listen, readThrough } from "./screen-reader"

const groupsAndButtons = (said: string[]) => said.filter((phrase) => phrase !== "status")

describe("Button Group, what a screen reader says", () => {
  it("reads nested groups by their names, each button inside its group", async () => {
    expect(groupsAndButtons(await readThrough(<ButtonGroupDemo />))).toEqual([
      "group, Message actions",
      "group, Navigation",
      "button, Go back, not disabled",
      "end of group, Navigation",
      "group, File",
      "button, Archive, not disabled",
      "button, Report, not disabled",
      "end of group, File",
      "group, Later",
      "button, Snooze, not disabled",
      "button, More options, not disabled",
      "end of group, Later",
      "end of group, Message actions",
    ])
  })

  it("never reads a separator, and reads a group's text as plain text", async () => {
    const said = groupsAndButtons(await readThrough(<ButtonGroupSeparatorExample />))
    expect(said.slice(0, 5)).toEqual(["group, Range", "button, Day, not disabled", "button, Week, not disabled", "button, Month, not disabled", "end of group, Range"])
    expect(said).toContain("1–10 of 240")
  })

  it("stops on each button with Tab, never the group or a separator", async () => {
    expect(
      await listen(<ButtonGroupSeparatorExample />, async (user) => {
        for (let i = 0; i < 4; i++) await user.tab()
      }),
    ).toEqual(["button, Day, not disabled", "button, Week, not disabled", "button, Month, not disabled", "button, Publish, not disabled"])
  })
})
