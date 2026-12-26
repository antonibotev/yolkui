"use client"

import * as React from "react"

import BarChartDemo from "@/components/examples/bar-chart-demo"
import BarChartCompact from "@/components/examples/bar-chart-compact"
import BarChartLines from "@/components/examples/bar-chart-lines"
import BarChartNegative from "@/components/examples/bar-chart-negative"
import BarChartPercent from "@/components/examples/bar-chart-percent"
import BarChartRtl from "@/components/examples/bar-chart-rtl"
import BarChartStacked from "@/components/examples/bar-chart-stacked"
import BarChartValueAxis from "@/components/examples/bar-chart-value-axis"
import BarChartVertical from "@/components/examples/bar-chart-vertical"

/** Every variant on one page: the docs examples and the props they leave out. */
export function BarChartKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["demo", <BarChartDemo key="bar-chart-demo" />],
    ["compact", <BarChartCompact key="bar-chart-compact" />],
    ["lines", <BarChartLines key="bar-chart-lines" />],
    ["negative", <BarChartNegative key="bar-chart-negative" />],
    ["percent", <BarChartPercent key="bar-chart-percent" />],
    ["rtl", <BarChartRtl key="bar-chart-rtl" />],
    ["stacked", <BarChartStacked key="bar-chart-stacked" />],
    ["value-axis", <BarChartValueAxis key="bar-chart-value-axis" />],
    ["vertical", <BarChartVertical key="bar-chart-vertical" />],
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
