"use client"

import { LineChart } from "@/components/ui/line-chart"

const desktop = [190, 250, 227, 238, 228, 158, 173, 215, 214, 274, 308, 252, 243, 235, 191, 241, 301, 294, 329, 328, 254, 255, 274, 262, 330, 378, 342, 347, 330, 268]
const mobile = [156, 110, 99, 101, 76, 112, 158, 147, 159, 156, 103, 105, 128, 124, 166, 197, 164, 158, 150, 111, 137, 177, 175, 204, 211, 160, 154, 160, 145, 189]
const tablet = [46, 47, 65, 64, 83, 97, 76, 69, 67, 50, 65, 89, 86, 95, 97, 69, 65, 74, 69, 90, 111, 96, 94, 90, 66, 74, 94, 93, 111, 119]
const data = desktop.map((value, i) => ({ day: `Nov ${i + 1}`, desktop: value, mobile: mobile[i], tablet: tablet[i] }))

const config = { desktop: { label: "Desktop" }, mobile: { label: "Mobile" }, tablet: { label: "Tablet" } }

/** Three lines over thirty days, with the total above the chart. Hover a day, or focus the chart and press the arrow keys. */
export default function LineChartDemo() {
  return (
    <div className="w-full max-w-xl">
      <LineChart
        data={data}
        index="day"
        categories={["desktop", "mobile", "tablet"]}
        config={config}
        title="Visitors by day and device"
        heading={
          <>
            <div className="text-body-sm text-muted-foreground">Visitors</div>
            <div className="text-h3 tabular-nums">14,732</div>
          </>
        }
      />
    </div>
  )
}
