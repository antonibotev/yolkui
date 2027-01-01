import * as React from "react"
import { describe, expect, it } from "vitest"

import SwitchControlled from "@/components/examples/switch-controlled"
import SwitchDemo from "@/components/examples/switch-demo"
import SwitchDisabled from "@/components/examples/switch-disabled"
import SwitchInvalid from "@/components/examples/switch-invalid"
import SwitchReadOnly from "@/components/examples/switch-readonly"
import SwitchSettings from "@/components/examples/switch-settings"
import { listen, readThrough } from "./screen-reader"

// The virtual reader takes FieldError (role alert) for an assertive live region and
// reads it again on attributes Base UI sets on it; real readers do not (Checkbox's
// reader test proves its text never changes). Those lines are left out here.
const heard = (said: string[]) => said.filter((phrase) => !phrase.startsWith("assertive:"))

describe("Switch, what a screen reader says", () => {
  it("reads each switch by its label, with checked or not checked, and the description after the name", async () => {
    expect(await readThrough(<SwitchDemo />)).toEqual([
      "switch, Email notifications, checked",
      "Email notifications",
      "switch, Focus mode, Mutes every notification until you turn it off., not checked",
      "Focus mode",
      "paragraph",
      "Mutes every notification until you turn it off.",
      "end of paragraph",
    ])
  })

  it("says the new state when focus comes back after Space", async () => {
    expect(
      await listen(<SwitchDemo />, async (user) => {
        await user.tab()
        await user.keyboard(" ")
        await user.tab()
        await user.tab({ shift: true })
      }),
    ).toEqual([
      "switch, Email notifications, checked",
      "switch, Focus mode, Mutes every notification until you turn it off., not checked",
      "switch, Email notifications, not checked",
    ])
  })

  it("names a settings row's switch by the label beside it, and describes it", async () => {
    expect(
      await listen(<SwitchSettings />, async (user) => {
        await user.tab()
        await user.tab()
      }),
    ).toEqual([
      "switch, Marketing emails, News about features and offers, at most twice a month., not checked",
      "switch, Security alerts, A sign-in from a new device or a changed password., checked",
    ])
  })

  it("reads the description that follows a controlled switch's state", async () => {
    expect(
      await listen(<SwitchControlled />, async (user) => {
        await user.tab()
        await user.keyboard(" ")
        await user.tab({ shift: true })
        await user.tab()
      }),
    ).toContain("switch, Auto-save, Save with Command S when you are ready., not checked")
  })

  it("says a disabled switch is disabled, with its reason, and Tab still reaches it", async () => {
    expect(
      await listen(<SwitchDisabled />, async (user) => {
        await user.tab()
        await user.tab()
      }),
    ).toEqual(["switch, Audit log, Available on the Business plan, not checked, disabled", "switch, Encryption at rest, checked, disabled"])
  })

  it("says an invalid switch is invalid and required, with the error as its description", async () => {
    expect(heard(await listen(<SwitchInvalid />, (user) => user.tab()))).toEqual([
      "switch, Automatic backups, Turn on backups to publish this workspace., not checked, invalid, required",
    ])
  })

  it("says read only, with who controls it", async () => {
    expect(await listen(<SwitchReadOnly />, (user) => user.tab())).toEqual([
      "switch, Two-factor authentication, Required by your organization. An admin can turn it off., checked, read only",
    ])
  })
})
