"use client"

import { BarChart } from "@/components/ui/bar-chart"

const revenue = [34200, 45000, 40860, 42840, 41040, 28440, 31140, 38700, 38520, 49320, 55440, 45360, 43740, 42300, 34380, 43380]
const target = [34000, 34900, 35800, 36700, 37600, 38500, 39400, 40300, 41200, 42100, 43000, 43900, 44800, 45700, 46600, 47500]
const data = revenue.map((value, i) => ({ day: `Nov ${i + 1}`, revenue: value, target: target[i] }))

const dollars = (value: number) => `$${(value / 1000).toFixed(1)}K`

/** Revenue as bars and the target as a line over them, both in dollars on one scale. */
export default function BarChartLines() {
  return (
    <div className="w-full max-w-xl">
      <BarChart
        data={data}
        index="day"
        categories={["revenue"]}
        lines={["target"]}
        config={{ revenue: { label: "Revenue" }, target: { label: "Target" } }}
        title="Revenue and target by day"
        valueFormatter={dollars}
        showLegend
      />
    </div>
  )
}
