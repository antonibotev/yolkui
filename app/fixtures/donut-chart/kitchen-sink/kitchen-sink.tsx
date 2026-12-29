"use client"

import * as React from "react"

import DonutChartDemo from "@/components/examples/donut-chart-demo"
import DonutChartColors from "@/components/examples/donut-chart-colors"
import DonutChartLegend from "@/components/examples/donut-chart-legend"
import DonutChartSize from "@/components/examples/donut-chart-size"
import DonutChartRtl from "@/components/examples/donut-chart-rtl"

/** Every variant on one page: the docs examples and the props they leave out. */
export function DonutChartKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["demo", <DonutChartDemo key="donut-chart-demo" />],
    ["colors", <DonutChartColors key="donut-chart-colors" />],
    ["legend", <DonutChartLegend key="donut-chart-legend" />],
    ["size", <DonutChartSize key="donut-chart-size" />],
    ["rtl", <DonutChartRtl key="donut-chart-rtl" />],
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
