import * as React from "react"
import { describe, expect, it } from "vitest"

import AutocompleteDemo from "@/components/examples/autocomplete-demo"
import AutocompleteGroups from "@/components/examples/autocomplete-groups"
import AutocompleteStates from "@/components/examples/autocomplete-states"
import { readThrough } from "./screen-reader"

describe("Autocomplete, what a screen reader says", () => {
  it("says the field as a combo box with its label and description, that it opens a list box and is collapsed", async () => {
    expect(await readThrough(<AutocompleteDemo />)).toMatchInlineSnapshot(`
      [
        "City",
        "group",
        "combobox, City, Where the order ships to., has popup listbox, not expanded, autocomplete in list",
        "end of group",
        "paragraph",
        "Where the order ships to.",
        "end of paragraph",
      ]
    `)
  })

  it("says a field with no Field by its aria-label", async () => {
    expect(await readThrough(<AutocompleteGroups />)).toMatchInlineSnapshot(`
      [
        "group",
        "combobox, Component, has popup listbox, not expanded, autocomplete in list",
        "end of group",
      ]
    `)
  })

  it("says a disabled field as disabled, with its reason", async () => {
    expect(await readThrough(<AutocompleteStates />)).toMatchInlineSnapshot(`
      [
        "City",
        "group",
        "combobox, City, Pick a country first., has popup listbox, not expanded, autocomplete in list, disabled",
        "end of group",
        "paragraph",
        "Pick a country first.",
        "end of paragraph",
        "City",
        "group",
        "combobox, City, Lisbon, Set by your billing address., has popup listbox, not expanded, no autocomplete, read only",
        "button, Clear, not disabled",
        "end of group",
        "paragraph",
        "Set by your billing address.",
        "end of paragraph",
        "City",
        "group",
        "combobox, City, Atlantis, We do not ship to this city., has popup listbox, not expanded, autocomplete in list, invalid",
        "button, Clear, not disabled",
        "end of group",
        "alert",
        "We do not ship to this city.",
        "end of alert",
        "status",
      ]
    `)
  })
})
