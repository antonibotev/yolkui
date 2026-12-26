"use client"

import * as React from "react"

import ChartDemo from "@/components/examples/chart-demo"
import ChartRtl from "@/components/examples/chart-rtl"
import ChartScatter from "@/components/examples/chart-scatter"
import ChartTooltip from "@/components/examples/chart-tooltip"

/** Every variant on one page: the docs examples and the props they leave out. */
export function ChartKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["demo", <ChartDemo key="chart-demo" />],
    ["rtl", <ChartRtl key="chart-rtl" />],
    ["scatter", <ChartScatter key="chart-scatter" />],
    ["tooltip", <ChartTooltip key="chart-tooltip" />],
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
