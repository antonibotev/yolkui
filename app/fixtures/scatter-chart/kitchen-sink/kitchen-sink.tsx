"use client"

import * as React from "react"

import ScatterChartDemo from "@/components/examples/scatter-chart-demo"
import ScatterChartGroups from "@/components/examples/scatter-chart-groups"
import ScatterChartLegend from "@/components/examples/scatter-chart-legend"
import ScatterChartRtl from "@/components/examples/scatter-chart-rtl"

/** Every variant on one page: the docs examples and the props they leave out. */
export function ScatterChartKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["demo", <ScatterChartDemo key="scatter-chart-demo" />],
    ["groups", <ScatterChartGroups key="scatter-chart-groups" />],
    ["legend", <ScatterChartLegend key="scatter-chart-legend" />],
    ["rtl", <ScatterChartRtl key="scatter-chart-rtl" />],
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
