"use client"

import { LineChart } from "@/components/ui/line-chart"

const revenue = [34200, 45000, 40900, 42800, 41000, 28400, 31100, 38700, 38500, 49300, 55400, 45400, 43700, 42300, 34400, 43400, 54200, 52900, 59200, 59000, 45700, 45900, 49300, 47200, 59400, 68000, 61600, 62500, 59400, 48200]
const data = revenue.map((value, i) => ({ day: `Nov ${i + 1}`, revenue: value }))

/** The values down the side. minValue starts the scale at 20K, so the changes of a high value show. */
export default function LineChartValueAxis() {
  return (
    <div className="w-full max-w-xl">
      <LineChart
        showYAxis
        minValue={20000}
        maxValue={70000}
        data={data}
        index="day"
        categories={["revenue"]}
        config={{ revenue: { label: "Revenue" } }}
        title="Revenue by day"
        valueFormatter={(value) => `$${value / 1000}K`}
      />
    </div>
  )
}
