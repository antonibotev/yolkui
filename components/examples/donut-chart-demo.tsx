"use client"

import { DonutChart } from "@/components/ui/donut-chart"

const data = [
  { device: "Desktop", visitors: 3150 },
  { device: "Mobile", visitors: 1970 },
  { device: "Tablet", visitors: 1235 },
]

/** Three parts of a total, which stands in the middle. Hover a part to read it there. */
export default function DonutChartDemo() {
  return (
    <div className="w-full max-w-xl">
      <DonutChart data={data} index="device" category="visitors" title="Visitors by device" label="Visitors" />
    </div>
  )
}
