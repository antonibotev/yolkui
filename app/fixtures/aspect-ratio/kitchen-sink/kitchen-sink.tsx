"use client"

import * as React from "react"

import AspectRatioContent from "@/components/examples/aspect-ratio-content"
import AspectRatioDemo from "@/components/examples/aspect-ratio-demo"
import AspectRatioGrid from "@/components/examples/aspect-ratio-grid"
import AspectRatioPortrait from "@/components/examples/aspect-ratio-portrait"
import AspectRatioRtl from "@/components/examples/aspect-ratio-rtl"
import AspectRatioSquare from "@/components/examples/aspect-ratio-square"

/** Every variant on one page: the docs examples and the props they leave out. */
export function AspectRatioKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["content", <AspectRatioContent key="aspect-ratio-content" />],
    ["demo", <AspectRatioDemo key="aspect-ratio-demo" />],
    ["grid", <AspectRatioGrid key="aspect-ratio-grid" />],
    ["portrait", <AspectRatioPortrait key="aspect-ratio-portrait" />],
    ["rtl", <AspectRatioRtl key="aspect-ratio-rtl" />],
    ["square", <AspectRatioSquare key="aspect-ratio-square" />],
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
