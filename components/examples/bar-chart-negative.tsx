"use client"

import { BarChart } from "@/components/ui/bar-chart"

const growth = [-13, -3, 1, 2, 8, 3, -6, -3, -4, -4, 8, 10, 7, 9, 2, -5]
const data = growth.map((value, i) => ({ day: `Nov ${i + 1}`, growth: value }))

/** Values under zero hang from a line at zero. */
export default function BarChartNegative() {
  return (
    <div className="w-full max-w-xl">
      <BarChart
        data={data}
        index="day"
        categories={["growth"]}
        config={{ growth: { label: "Growth" } }}
        title="Growth by day"
        valueFormatter={(value) => `${value}%`}
      />
    </div>
  )
}
