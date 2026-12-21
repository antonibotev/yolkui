"use client"

import * as React from "react"

import ScrollAreaBoth from "@/components/examples/scroll-area-both"
import ScrollAreaDemo from "@/components/examples/scroll-area-demo"
import ScrollAreaFade from "@/components/examples/scroll-area-fade"
import ScrollAreaHorizontal from "@/components/examples/scroll-area-horizontal"
import ScrollAreaRtl from "@/components/examples/scroll-area-rtl"

/** Every variant on one page: the docs examples and the props they leave out. */
export function ScrollAreaKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["both", <ScrollAreaBoth key="scroll-area-both" />],
    ["demo", <ScrollAreaDemo key="scroll-area-demo" />],
    ["fade", <ScrollAreaFade key="scroll-area-fade" />],
    ["horizontal", <ScrollAreaHorizontal key="scroll-area-horizontal" />],
    ["rtl", <ScrollAreaRtl key="scroll-area-rtl" />],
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
