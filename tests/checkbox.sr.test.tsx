import * as React from "react"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import CheckboxDemo from "@/components/examples/checkbox-demo"
import CheckboxDisabled from "@/components/examples/checkbox-disabled"
import CheckboxGroupExample from "@/components/examples/checkbox-group"
import CheckboxInvalid from "@/components/examples/checkbox-invalid"
import CheckboxReadOnly from "@/components/examples/checkbox-read-only"
import { listen, readThrough } from "./screen-reader"

// The virtual reader takes FieldError (role alert) for an assertive live region and
// reads it again on every attribute Base UI sets on it (data-focused, data-dirty,
// data-filled). Live regions announce added content and text, not attributes, so
// real readers do not; those lines are left out here, and the last test proves the
// error's text never changes while the box is used.
const heard = (said: string[]) => said.filter((phrase) => !phrase.startsWith("assertive:"))

describe("Checkbox, what a screen reader says", () => {
  it("says the name, the description and checked or not checked on Tab, and the new state when focus comes back", async () => {
    expect(
      await listen(<CheckboxDemo />, async (user) => {
        await user.tab()
        await user.keyboard(" ")
        await user.tab()
        await user.tab({ shift: true })
      }),
    ).toEqual([
      "checkbox, Remember this device, checked",
      "checkbox, Product updates, A short email when something new ships, at most once a month., not checked",
      "checkbox, Remember this device, not checked",
    ])
  })

  it("reads a group by its legend, the parent as partially checked and controlling its children", async () => {
    const said = await readThrough(<CheckboxGroupExample />)
    expect(said.filter((phrase) => !["Notify me about", "All activity", "Mentions", "Comments", "New followers", "status"].includes(phrase))).toEqual([
      "group, Notify me about",
      "checkbox, All activity, partially checked, 3 controls",
      "checkbox, Mentions, checked",
      "checkbox, Comments, checked",
      "checkbox, New followers, not checked",
      "end of group, Notify me about",
    ])
  })

  it("says a parent is checked once Space checks every child", async () => {
    expect(
      await listen(<CheckboxGroupExample />, async (user) => {
        await user.tab()
        await user.keyboard(" ")
        await user.tab()
        await user.tab({ shift: true })
      }),
    ).toEqual([
      "checkbox, All activity, partially checked, 3 controls",
      "checkbox, Mentions, checked",
      "checkbox, All activity, checked, 3 controls",
    ])
  })

  it("says a disabled checkbox is disabled, with its reason, and Tab still reaches it", async () => {
    expect(
      await listen(<CheckboxDisabled />, async (user) => {
        await user.tab()
        await user.tab()
      }),
    ).toEqual([
      "checkbox, Require single sign-on, Available on the Business plan, not checked, disabled",
      "checkbox, Daily backups, checked, disabled",
    ])
  })

  it("says an invalid checkbox is invalid and required, with the error as its description", async () => {
    expect(heard(await listen(<CheckboxInvalid />, (user) => user.tab()))).toEqual([
      "checkbox, I agree to the terms, Accept the terms to continue., not checked, invalid, required",
    ])
  })

  it("says read-only, with who controls it", async () => {
    expect(await listen(<CheckboxReadOnly />, (user) => user.tab())).toEqual([
      "checkbox, Keep an audit log, Set by your organization. Ask an admin to change it., checked, read only",
    ])
  })

  it("never adds or rewrites the error's text while the box is focused and toggled", async () => {
    const user = userEvent.setup()
    render(<CheckboxInvalid />)
    const error = screen.getByRole("alert")
    const changes: string[] = []
    const observer = new MutationObserver((records) => {
      for (const record of records) if (record.type !== "attributes") changes.push(record.type)
    })
    observer.observe(error, { subtree: true, childList: true, characterData: true, attributes: true })
    await user.tab()
    await user.keyboard(" ")
    await user.keyboard(" ")
    observer.disconnect()
    expect(changes).toEqual([])
    expect(screen.getByRole("alert")).toBe(error)
  })
})
