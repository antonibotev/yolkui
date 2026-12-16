import * as React from "react"
import { describe, expect, it } from "vitest"

import AvatarGroupExample from "@/components/examples/avatar-group"
import AvatarListExample from "@/components/examples/avatar-list"
import AvatarStatusExample from "@/components/examples/avatar-status"
import { readThrough } from "./screen-reader"

const items = (lines: string[]) => lines.filter((line) => line !== "status")

// The virtual reader also reads the initials inside an image; real readers do not, as
// ARIA makes an image's children presentational.

describe("Avatar, what a screen reader says", () => {
  it("says a named avatar as one image named after the person, with the status in words", async () => {
    expect(items(await readThrough(<AvatarStatusExample />))).toMatchInlineSnapshot(`
      [
        "image, Ada Lovelace (Online)",
        "AL",
        "end of image, Ada Lovelace (Online)",
        "image, Grace Hopper (Away)",
        "GH",
        "end of image, Grace Hopper (Away)",
        "image, Margaret Hamilton (Busy)",
        "MH",
        "end of image, Margaret Hamilton (Busy)",
        "image, Mary Shelley (Offline)",
        "MS",
        "end of image, Mary Shelley (Offline)",
        "image, Alan Kay (Verified)",
        "AK",
        "end of image, Alan Kay (Verified)",
      ]
    `)
  })

  it("says the group's name, each person, and the count in words, never +3", async () => {
    const said = items(await readThrough(<AvatarGroupExample />))
    expect(said[0]).toBe("group, Shared with 7 people (sm)")
    expect(said.filter((line) => line.startsWith("image, "))).toHaveLength(12)
    expect(said.filter((line) => line.includes("3 more people"))).toHaveLength(3)
    expect(said.some((line) => line.includes("+3"))).toBe(false)
  })

  it("skips an avatar whose name is printed beside it", async () => {
    expect(items(await readThrough(<AvatarListExample />))).toMatchInlineSnapshot(`
      [
        "list",
        "listitem, level 1, position 1, set size 3",
        "paragraph",
        "Ada Lovelace",
        "end of paragraph",
        "paragraph",
        "ada@yolkui.com",
        "· online",
        "end of paragraph",
        "Owner",
        "end of listitem, level 1, position 1, set size 3",
        "listitem, level 1, position 2, set size 3",
        "paragraph",
        "Grace Hopper",
        "end of paragraph",
        "paragraph",
        "grace@yolkui.com",
        "· away",
        "end of paragraph",
        "Editor",
        "end of listitem, level 1, position 2, set size 3",
        "listitem, level 1, position 3, set size 3",
        "paragraph",
        "Margaret Hamilton",
        "end of paragraph",
        "paragraph",
        "margaret@yolkui.com",
        "end of paragraph",
        "Viewer",
        "end of listitem, level 1, position 3, set size 3",
        "end of list",
      ]
    `)
  })
})
