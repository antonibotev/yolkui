import * as React from "react"
import { describe, expect, it } from "vitest"

import ListboxDemo from "@/components/examples/listbox-demo"
import ListboxMultiple from "@/components/examples/listbox-multiple"
import ListboxGroups from "@/components/examples/listbox-groups"
import { readThrough } from "./screen-reader"

describe("Listbox, what a screen reader says", () => {
  it("says the list by its name and each option with whether it is chosen and its place", async () => {
    expect(await readThrough(<ListboxDemo />)).toMatchInlineSnapshot(`
      [
        "listbox, Plan, orientated vertically",
        "option, Free, not selected, position 1, set size 4",
        "option, Pro, selected, position 2, set size 4",
        "option, Team, not selected, position 3, set size 4",
        "option, Enterprise, not selected, position 4, set size 4",
        "end of listbox, Plan, orientated vertically",
      ]
    `)
  })

  it("says that a list takes several choices", async () => {
    expect(await readThrough(<ListboxMultiple />)).toMatchInlineSnapshot(`
      [
        "listbox, Toppings, orientated vertically, multi-selectable",
        "option, Mushrooms, selected, position 1, set size 5",
        "option, Olives, not selected, position 2, set size 5",
        "option, Peppers, not selected, position 3, set size 5",
        "option, Onions, not selected, position 4, set size 5",
        "option, Basil, selected, position 5, set size 5",
        "end of listbox, Toppings, orientated vertically, multi-selectable",
        "paragraph",
        "Chosen: Mushrooms, Basil",
        "end of paragraph",
      ]
    `)
  })

  it("says a group by its label before its options", async () => {
    expect(await readThrough(<ListboxGroups />)).toMatchInlineSnapshot(`
      [
        "listbox, Time zone, orientated vertically",
        "group, Europe",
        "Europe",
        "option, London, selected, position 1, set size 2",
        "option, Berlin, not selected, position 2, set size 2",
        "end of group, Europe",
        "group, Americas",
        "Americas",
        "option, New York, not selected, position 1, set size 2",
        "option, Chicago, not selected, position 2, set size 2",
        "end of group, Americas",
        "end of listbox, Time zone, orientated vertically",
      ]
    `)
  })
})
