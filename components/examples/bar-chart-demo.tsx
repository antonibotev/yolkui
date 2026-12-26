"use client"

import { BarChart } from "@/components/ui/bar-chart"

const desktop = [190, 250, 227, 238, 228, 158, 173, 215]
const mobile = [156, 110, 99, 101, 76, 112, 158, 147]
const tablet = [46, 47, 65, 64, 83, 97, 76, 69]
const data = desktop.map((value, i) => ({ day: `Nov ${i + 1}`, desktop: value, mobile: mobile[i], tablet: tablet[i] }))

const config = { desktop: { label: "Desktop" }, mobile: { label: "Mobile" }, tablet: { label: "Tablet" } }

/** Three bars for each of eight days, with the total above the chart. Hover a day, or focus the chart and press the arrow keys. */
export default function BarChartDemo() {
  return (
    <div className="w-full max-w-xl">
      <BarChart
        data={data}
        index="day"
        categories={["desktop", "mobile", "tablet"]}
        config={config}
        title="Visitors by day and device"
        heading={
          <>
            <div className="text-body-sm text-muted-foreground">Visitors</div>
            <div className="text-h3 tabular-nums">3,185</div>
          </>
        }
      />
    </div>
  )
}
