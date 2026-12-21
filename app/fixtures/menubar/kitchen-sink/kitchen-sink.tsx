"use client"

import * as React from "react"

import MenubarCheckbox from "@/components/examples/menubar-checkbox"
import MenubarDemo from "@/components/examples/menubar-demo"
import MenubarIcons from "@/components/examples/menubar-icons"
import MenubarRadio from "@/components/examples/menubar-radio"
import MenubarRtl from "@/components/examples/menubar-rtl"
import { EditorBar, WideBar } from "../bars"

/** Every variant on one page: the docs examples and the props they leave out. */
export function MenubarKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["demo", <MenubarDemo key="demo" />],
    ["checkbox", <MenubarCheckbox key="checkbox" />],
    ["radio", <MenubarRadio key="radio" />],
    ["icons", <MenubarIcons key="icons" />],
    ["rtl", <MenubarRtl key="rtl" />],
    ["vertical", <EditorBar key="vertical" name="Vertical" orientation="vertical" />],
    ["disabled menu", <EditorBar key="disabled-menu" name="One menu off" disabledEdit />],
    ["disabled bar", <EditorBar key="disabled-bar" name="All off" disabled />],
    ["no loop", <EditorBar key="no-loop" name="No loop" loopFocus={false} />],
    ["wide", <WideBar key="wide" name="Wide" />],
  ]
  return (
    <div className="flex flex-col gap-6">
      {variants.map(([name, node]) => (
        <section key={name} aria-label={name} data-variant={name} className="flex flex-col items-start gap-2">
          {node}
        </section>
      ))}
    </div>
  )
}
