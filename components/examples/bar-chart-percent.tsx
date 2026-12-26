"use client"

import { BarChart } from "@/components/ui/bar-chart"

const desktop = [190, 250, 227, 238, 228, 158, 173, 215, 214, 274, 308, 252, 243, 235, 191, 241]
const mobile = [156, 110, 99, 101, 76, 112, 158, 147, 159, 156, 103, 105, 128, 124, 166, 197]
const tablet = [46, 47, 65, 64, 83, 97, 76, 69, 67, 50, 65, 89, 86, 95, 97, 69]
const data = desktop.map((value, i) => ({ day: `Nov ${i + 1}`, desktop: value, mobile: mobile[i], tablet: tablet[i] }))

const config = { desktop: { label: "Desktop" }, mobile: { label: "Mobile" }, tablet: { label: "Tablet" } }

/** Every bar reaches 100%, and its parts show the share of each device. The tooltip keeps the real numbers. */
export default function BarChartPercent() {
  return (
    <div className="w-full max-w-xl">
      <BarChart
        type="percent"
        showLegend
        data={data}
        index="day"
        categories={["desktop", "mobile", "tablet"]}
        config={config}
        title="Share of visitors by day and device"
      />
    </div>
  )
}
