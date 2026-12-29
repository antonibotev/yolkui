"use client"

import * as React from "react"

import RadarChartDemo from "@/components/examples/radar-chart-demo"
import RadarChartLegend from "@/components/examples/radar-chart-legend"
import RadarChartLines from "@/components/examples/radar-chart-lines"
import RadarChartRtl from "@/components/examples/radar-chart-rtl"

/** Every variant on one page: the docs examples and the props they leave out. */
export function RadarChartKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["demo", <RadarChartDemo key="radar-chart-demo" />],
    ["legend", <RadarChartLegend key="radar-chart-legend" />],
    ["lines", <RadarChartLines key="radar-chart-lines" />],
    ["rtl", <RadarChartRtl key="radar-chart-rtl" />],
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
