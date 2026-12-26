"use client"

import { LineChart } from "@/components/ui/line-chart"

const desktop = [190, 250, 227, 238, 228, 158, 173, 215, 214, 274, 308, 252, 243, 235, 191, 241, 301, 294, 329, 328, 254, 255, 274, 262, 330, 378, 342, 347, 330, 268]
const data = desktop.map((value, i) => ({ day: `Nov ${i + 1}`, desktop: value }))

/** Only the line, for a small card: no names, no lines behind it and no tooltip. className sets the height. */
export default function LineChartCompact() {
  return (
    <div className="w-full max-w-xl">
      <LineChart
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
