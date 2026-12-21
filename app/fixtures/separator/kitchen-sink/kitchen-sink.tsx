"use client"

import * as React from "react"

import SeparatorDemo from "@/components/examples/separator-demo"
import SeparatorList from "@/components/examples/separator-list"
import SeparatorMenu from "@/components/examples/separator-menu"
import SeparatorRtl from "@/components/examples/separator-rtl"
import SeparatorVertical from "@/components/examples/separator-vertical"

/** Every variant on one page: the docs examples and the props they leave out. */
export function SeparatorKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["demo", <SeparatorDemo key="separator-demo" />],
    ["list", <SeparatorList key="separator-list" />],
    ["menu", <SeparatorMenu key="separator-menu" />],
    ["rtl", <SeparatorRtl key="separator-rtl" />],
    ["vertical", <SeparatorVertical key="separator-vertical" />],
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
