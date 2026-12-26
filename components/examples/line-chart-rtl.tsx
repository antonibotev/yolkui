"use client"

import { DirectionProvider } from "@base-ui/react/direction-provider"

import { LineChart } from "@/components/ui/line-chart"

const desktop = [190, 250, 227, 238, 228, 158, 173, 215, 214, 274, 308, 252, 243, 235, 191, 241, 301, 294, 329, 328, 254, 255, 274, 262, 330, 378, 342, 347, 330, 268]
const mobile = [156, 110, 99, 101, 76, 112, 158, 147, 159, 156, 103, 105, 128, 124, 166, 197, 164, 158, 150, 111, 137, 177, 175, 204, 211, 160, 154, 160, 145, 189]
const data = desktop.map((value, i) => ({ day: `${i + 1} نوفمبر`, desktop: value, mobile: mobile[i] }))

// "Desktop" · "Mobile"
const config = { desktop: { label: "سطح المكتب" }, mobile: { label: "الجوال" } }

/** The first day stands on the right, and ArrowLeft moves to the next one. The text is Arabic (lang="ar"), as in a real RTL app. */
export default function LineChartRtl() {
  return (
    <DirectionProvider direction="rtl">
      <div dir="rtl" lang="ar" className="w-full max-w-xl">
        {/* "Visitors by day" */}
        <LineChart showLegend data={data} index="day" categories={["desktop", "mobile"]} config={config} title="الزوار حسب اليوم" />
      </div>
    </DirectionProvider>
  )
}
