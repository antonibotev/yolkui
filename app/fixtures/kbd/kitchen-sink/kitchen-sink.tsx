"use client"

import * as React from "react"

import KbdButton from "@/components/examples/kbd-button"
import KbdDemo from "@/components/examples/kbd-demo"
import KbdGroup from "@/components/examples/kbd-group"
import KbdIcons from "@/components/examples/kbd-icons"
import KbdInputGroup from "@/components/examples/kbd-input-group"
import KbdPlain from "@/components/examples/kbd-plain"
import KbdRtl from "@/components/examples/kbd-rtl"
import KbdTooltip from "@/components/examples/kbd-tooltip"

/** Every variant on one page: the docs examples and the props they leave out. */
export function KbdKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["button", <KbdButton key="kbd-button" />],
    ["demo", <KbdDemo key="kbd-demo" />],
    ["group", <KbdGroup key="kbd-group" />],
    ["icons", <KbdIcons key="kbd-icons" />],
    ["input group", <KbdInputGroup key="kbd-input-group" />],
    ["plain", <KbdPlain key="kbd-plain" />],
    ["rtl", <KbdRtl key="kbd-rtl" />],
    ["tooltip", <KbdTooltip key="kbd-tooltip" />],
  ]
  return (
    <div className="flex flex-col gap-12">
      {variants.map(([name, node]) => (
        <section key={name} aria-label={name} data-variant={name}>
          {node}
        </section>
      ))}
    </div>
  )
}
