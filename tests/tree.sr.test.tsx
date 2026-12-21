import * as React from "react"
import { describe, expect, it } from "vitest"

import TreeDemo from "@/components/examples/tree-demo"
import TreeLinks from "@/components/examples/tree-links"
import TreeDisabled from "@/components/examples/tree-disabled"
import { readThrough } from "./screen-reader"

describe("Tree, what a screen reader says", () => {
  it("says the tree by its name and each item with its level, its place, and whether a branch is open", async () => {
    expect(await readThrough(<TreeDemo />)).toMatchInlineSnapshot(`
      [
        "tree, Project files, orientated vertically",
        "treeitem, app, expanded, level 1, position 1, not selected, set size 3",
        "app",
        "group",
        "treeitem, layout.tsx, level 2, position 1, not selected, set size 2",
        "layout.tsx",
        "end of treeitem, layout.tsx, level 2, position 1, not selected, set size 2",
        "treeitem, page.tsx, level 2, position 2, selected, set size 2",
        "page.tsx",
        "end of treeitem, page.tsx, level 2, position 2, selected, set size 2",
        "end of group",
        "end of treeitem, app, expanded, level 1, position 1, not selected, set size 3",
        "treeitem, components, not expanded, level 1, position 2, not selected, set size 3",
        "components",
        "end of treeitem, components, not expanded, level 1, position 2, not selected, set size 3",
        "treeitem, README.md, level 1, position 3, not selected, set size 3",
        "README.md",
        "end of treeitem, README.md, level 1, position 3, not selected, set size 3",
        "end of tree, Project files, orientated vertically",
      ]
    `)
  })

  it("says a row of a link tree as an item that holds a link", async () => {
    expect(await readThrough(<TreeLinks />)).toMatchInlineSnapshot(`
      [
        "tree, Documentation, orientated vertically",
        "treeitem, Introduction, level 1, position 1, set size 2",
        "link, Introduction",
        "Introduction",
        "end of link, Introduction",
        "end of treeitem, Introduction, level 1, position 1, set size 2",
        "treeitem, Components, expanded, level 1, position 2, set size 2",
        "Components",
        "group",
        "treeitem, Button, level 2, position 1, set size 3",
        "link, Button",
        "Button",
        "end of link, Button",
        "end of treeitem, Button, level 2, position 1, set size 3",
        "treeitem, Dialog, current page, level 2, position 2, set size 3",
        "link, Dialog",
        "Dialog",
        "end of link, Dialog",
        "end of treeitem, Dialog, current page, level 2, position 2, set size 3",
        "treeitem, Tree, level 2, position 3, set size 3",
        "link, Tree",
        "Tree",
        "end of link, Tree",
        "end of treeitem, Tree, level 2, position 3, set size 3",
        "end of group",
        "end of treeitem, Components, expanded, level 1, position 2, set size 2",
        "end of tree, Documentation, orientated vertically",
      ]
    `)
  })

  it("says a disabled item as disabled where the tree reads it", async () => {
    expect(await readThrough(<TreeDisabled />)).toMatchInlineSnapshot(`
      [
        "tree, Plans, orientated vertically",
        "treeitem, Personal, level 1, position 1, not selected, set size 3",
        "Personal",
        "end of treeitem, Personal, level 1, position 1, not selected, set size 3",
        "treeitem, Team, expanded, level 1, position 2, not selected, set size 3",
        "Team",
        "group",
        "treeitem, Members, level 2, position 1, not selected, set size 2",
        "Members",
        "end of treeitem, Members, level 2, position 1, not selected, set size 2",
        "treeitem, Audit logEnterprise, disabled, level 2, position 2, not selected, set size 2",
        "Audit log",
        "Enterprise",
        "end of treeitem, Audit logEnterprise, disabled, level 2, position 2, not selected, set size 2",
        "end of group",
        "end of treeitem, Team, expanded, level 1, position 2, not selected, set size 3",
        "treeitem, Enterprise, disabled, not expanded, level 1, position 3, not selected, set size 3",
        "Enterprise",
        "end of treeitem, Enterprise, disabled, not expanded, level 1, position 3, not selected, set size 3",
        "end of tree, Plans, orientated vertically",
      ]
    `)
  })
})
