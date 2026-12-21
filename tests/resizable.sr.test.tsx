import * as React from "react"
import { describe, expect, it } from "vitest"

import ResizableDemo from "@/components/examples/resizable-demo"
import ResizableVertical from "@/components/examples/resizable-vertical"
import ResizableDisabled from "@/components/examples/resizable-disabled"
import { readThrough } from "./screen-reader"

describe("Resizable, what a screen reader says", () => {
  it("says each line as a separator named for the panel it resizes, with its direction and value", async () => {
    expect(await readThrough(<ResizableDemo />)).toMatchInlineSnapshot(`
      [
        "Folders",
        "separator, Resize folders, orientated vertically, max value 100, min value 0, 1 control, 50",
        "Inbox",
        "separator, Resize inbox, orientated horizontally, max value 100, min value 0, 1 control, 50",
        "Message",
      ]
    `)
  })

  it("says the line between stacked panels as a horizontal separator", async () => {
    expect(await readThrough(<ResizableVertical />)).toMatchInlineSnapshot(`
      [
        "Editor",
        "separator, Resize editor, orientated horizontally, max value 100, min value 0, 1 control, 50",
        "Terminal",
      ]
    `)
  })

  it("says a disabled line as disabled, with its reason", async () => {
    expect(await readThrough(<ResizableDisabled />)).toMatchInlineSnapshot(`
      [
        "Sidebar",
        "separator, Resize sidebar, Locked while the layout is shared, orientated vertically, max value 100, min value 0, 1 control, disabled, 50",
        "Content",
      ]
    `)
  })
})
