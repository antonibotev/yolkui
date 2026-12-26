"use client"

import { BarChart } from "@/components/ui/bar-chart"

const data = [
  { month: "January", orders: 186 },
  { month: "February", orders: 205 },
  { month: "March", orders: 237 },
  { month: "April", orders: 173 },
  { month: "May", orders: 209 },
  { month: "June", orders: 264 },
  { month: "July", orders: 251 },
  { month: "August", orders: 198 },
  { month: "September", orders: 287 },
  { month: "October", orders: 312 },
  { month: "November", orders: 358 },
  { month: "December", orders: 341 },
]

/** The values down the side, from 0 to a maximum of your own. indexFormatter shortens the months on the axis, and the tooltip keeps them whole. */
export default function BarChartValueAxis() {
  return (
    <div className="w-full max-w-xl">
      <BarChart
        showYAxis
        minValue={0}
        maxValue={400}
        data={data}
        index="month"
        categories={["orders"]}
        config={{ orders: { label: "Orders" } }}
        title="Orders by month"
        indexFormatter={(month) => month.slice(0, 3)}
      />
    </div>
  )
}
