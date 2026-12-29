"use client"

import { DonutChart } from "@/components/ui/donut-chart"

const data = [
  { source: "Search", visits: 5230 },
  { source: "Direct", visits: 3110 },
  { source: "Social", visits: 1480 },
  { source: "Email", visits: 760 },
]

/** The ring grows with the height of the chart. thickness is in pixels and stays the same at every size. */
export default function DonutChartSize() {
  return (
    <div className="w-full max-w-xl">
      <DonutChart className="h-72" thickness={12} data={data} index="source" category="visits" title="Visits by source" label="Visits" />
    </div>
  )
}
