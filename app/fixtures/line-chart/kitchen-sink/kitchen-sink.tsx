"use client"

import * as React from "react"

import LineChartDemo from "@/components/examples/line-chart-demo"
import LineChartCompact from "@/components/examples/line-chart-compact"
import LineChartGaps from "@/components/examples/line-chart-gaps"
import LineChartLegend from "@/components/examples/line-chart-legend"
import LineChartRtl from "@/components/examples/line-chart-rtl"
import LineChartValueAxis from "@/components/examples/line-chart-value-axis"

/** Every variant on one page: the docs examples and the props they leave out. */
export function LineChartKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["demo", <LineChartDemo key="line-chart-demo" />],
    ["compact", <LineChartCompact key="line-chart-compact" />],
    ["gaps", <LineChartGaps key="line-chart-gaps" />],
    ["legend", <LineChartLegend key="line-chart-legend" />],
    ["rtl", <LineChartRtl key="line-chart-rtl" />],
    ["value-axis", <LineChartValueAxis key="line-chart-value-axis" />],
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
