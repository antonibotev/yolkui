"use client"

import * as React from "react"

import MenubarRtl from "@/components/examples/menubar-rtl"
import { EditorBar, WideBar } from "./bars"

/**
 * A bar between two buttons (so Tab has somewhere to come from and go to) that
 * says which item ran, one with a disabled menu, one wider than a phone, and the
 * right-to-left example.
 */
export function MenubarFixture() {
  const [ran, setRan] = React.useState("")
  return (
    <div className="flex flex-col items-start gap-8">
      <button type="button">Before</button>
      <EditorBar name="Document" onRun={setRan} />
      <button type="button">After</button>
      <output aria-label="Ran">{ran}</output>
      <EditorBar name="Draft" disabledEdit />
      <div className="max-w-full">
        <WideBar name="Everything" />
      </div>
      <MenubarRtl />
    </div>
  )
}
