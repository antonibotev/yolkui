"use client"

import { BarChart } from "@/components/ui/bar-chart"

const desktop = [190, 250, 227, 238, 228, 158, 173, 215, 214, 274, 308, 252, 243, 235, 191, 241]
const data = desktop.map((value, i) => ({ day: `Nov ${i + 1}`, desktop: value }))

/** Only the bars, for a small card: no names, no lines and no tooltip. className sets the height. */
export default function BarChartCompact() {
  return (
    <div className="w-full max-w-xl">
      <BarChart
        data={data}
        index="day"
        categories={["desktop"]}
        title="Desktop visitors by day"
        showXAxis={false}
        showGridLines={false}
        showTooltip={false}
        className="h-32"
      />
    </div>
  )
}
