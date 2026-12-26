"use client"

import { LineChart } from "@/components/ui/line-chart"

const temperature = [8, 7, 5, 5, 2, 1, null, null, 7, 10, 7, 4, 5, null, 4, null, 10, 9, 10, 6, 4, 7, null, null, null, 11, 9, 9, 6, 6]
const data = temperature.map((value, i) => ({ day: `Nov ${i + 1}`, temperature: value }))

/** A day without a value leaves a gap, and a value between two gaps shows as a dot. */
export default function LineChartGaps() {
  return (
    <div className="w-full max-w-xl">
      <LineChart
        data={data}
        index="day"
        categories={["temperature"]}
        config={{ temperature: { label: "Temperature" } }}
        title="Temperature by day, some days missing"
        valueFormatter={(value) => `${value} °C`}
      />
    </div>
  )
}
