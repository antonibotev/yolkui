"use client"

import * as React from "react"

import BarListDemo from "@/components/examples/bar-list-demo"
import BarListLinks from "@/components/examples/bar-list-links"
import BarListOrder from "@/components/examples/bar-list-order"
import BarListRtl from "@/components/examples/bar-list-rtl"

/** Every variant on one page: the docs examples and the props they leave out. */
export function BarListKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["demo", <BarListDemo key="bar-list-demo" />],
    ["links", <BarListLinks key="bar-list-links" />],
    ["order", <BarListOrder key="bar-list-order" />],
    ["rtl", <BarListRtl key="bar-list-rtl" />],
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
