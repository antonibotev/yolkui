"use client"

import { LineChart } from "@/components/ui/line-chart"

const desktop = [190, 250, 227, 238, 228, 158, 173, 215, 214, 274, 308, 252, 243, 235, 191, 241, 301, 294, 329, 328, 254, 255, 274, 262, 330, 378, 342, 347, 330, 268]
const mobile = [156, 110, 99, 101, 76, 112, 158, 147, 159, 156, 103, 105, 128, 124, 166, 197, 164, 158, 150, 111, 137, 177, 175, 204, 211, 160, 154, 160, 145, 189]
const data = desktop.map((value, i) => ({ day: `Nov ${i + 1}`, desktop: value, mobile: mobile[i] }))

const config = { desktop: { label: "Desktop" }, mobile: { label: "Mobile" } }

/** showTotals names each line above the chart, with its sum. */
export default function LineChartLegend() {
  return (
    <div className="w-full max-w-xl">
      <LineChart showTotals data={data} index="day" categories={["desktop", "mobile"]} config={config} title="Visitors by day and device" />
    </div>
  )
}
