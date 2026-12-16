import * as React from "react"
import { describe, expect, it } from "vitest"

import AlertCloseExample from "@/components/examples/alert-close"
import AlertTones from "@/components/examples/alert-tones"
import { listen, readThrough } from "./screen-reader"

// The virtual reader follows changes inside a live region that is already there, not
// an alert inserted into the page; that case is owed to VoiceOver and NVDA.
describe("Alert, what a screen reader says", () => {
  it("says each tone in words before the message, never the icon", async () => {
    expect(await readThrough(<AlertTones />)).toMatchInlineSnapshot(`
      [
        "status",
        "Scheduled maintenance",
        "The dashboard will be read-only on Sunday from 02:00 to 04:00 UTC.",
        "end of status",
        "status",
        "Info",
        ":",
        "A new version is ready",
        "Reload the page to get it.",
        "end of status",
        "status",
        "Success",
        ":",
        "Payment received",
        "A receipt is on its way to your email.",
        "end of status",
        "alert",
        "Warning",
        ":",
        "Storage almost full",
        "You have used 9.4 of 10 GB.",
        "end of alert",
        "alert",
        "Error",
        ":",
        "Payment failed",
        "Check your card details and try again.",
        "end of alert",
      ]
    `)
  })

  it("says the close button, then where focus lands once the alert is gone", async () => {
    expect(
      await listen(<AlertCloseExample />, async (user) => {
        await user.tab()
        await user.keyboard("{Enter}")
      }),
    ).toMatchInlineSnapshot(`
      [
        "button, Close, not disabled",
        "button, Show the alert, not disabled",
      ]
    `)
  })
})
