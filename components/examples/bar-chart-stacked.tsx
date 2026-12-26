"use client"

import { BarChart } from "@/components/ui/bar-chart"

const desktop = [190, 250, 227, 238, 228, 158, 173, 215, 214, 274, 308, 252, 243, 235, 191, 241]
const mobile = [156, 110, 99, 101, 76, 112, 158, 147, 159, 156, 103, 105, 128, 124, 166, 197]
const tablet = [46, 47, 65, 64, 83, 97, 76, 69, 67, 50, 65, 89, 86, 95, 97, 69]
const data = desktop.map((value, i) => ({ day: `Nov ${i + 1}`, desktop: value, mobile: mobile[i], tablet: tablet[i] }))

const config = { desktop: { label: "Desktop" }, mobile: { label: "Mobile" }, tablet: { label: "Tablet" } }

/** The devices of each day stacked into one bar, with each device's total above the chart. */
export default function BarChartStacked() {
  return (
    <div className="w-full max-w-xl">
      <BarChart
        type="stacked"
        showTotals
        data={data}
        index="day"
        categories={["desktop", "mobile", "tablet"]}
        config={config}
        title="Visitors by day, stacked by device"
      />
    </div>
  )
}
