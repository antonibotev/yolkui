"use client"

import * as React from "react"

import AreaChartDemo from "@/components/examples/area-chart-demo"
import AreaChartPercent from "@/components/examples/area-chart-percent"
import AreaChartRtl from "@/components/examples/area-chart-rtl"
import AreaChartStacked from "@/components/examples/area-chart-stacked"

/** Every variant on one page: the docs examples and the props they leave out. */
export function AreaChartKitchenSink() {
  const variants: [string, React.ReactNode][] = [
    ["demo", <AreaChartDemo key="area-chart-demo" />],
    ["percent", <AreaChartPercent key="area-chart-percent" />],
    ["rtl", <AreaChartRtl key="area-chart-rtl" />],
    ["stacked", <AreaChartStacked key="area-chart-stacked" />],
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
