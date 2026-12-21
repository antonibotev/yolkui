"use client"

import * as React from "react"

import HoverCardDelay from "@/components/examples/hover-card-delay"
import HoverCardDemo from "@/components/examples/hover-card-demo"
import HoverCardRtl from "@/components/examples/hover-card-rtl"
import HoverCardSides from "@/components/examples/hover-card-sides"
import HoverCardText from "@/components/examples/hover-card-text"

/** Every variant on one page: the docs examples and the props they leave out. */
export function HoverCardKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["delay", <HoverCardDelay key="hover-card-delay" />],
    ["demo", <HoverCardDemo key="hover-card-demo" />],
    ["rtl", <HoverCardRtl key="hover-card-rtl" />],
    ["sides", <HoverCardSides key="hover-card-sides" />],
    ["text", <HoverCardText key="hover-card-text" />],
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
