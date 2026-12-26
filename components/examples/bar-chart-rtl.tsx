"use client"

import { DirectionProvider } from "@base-ui/react/direction-provider"

import { BarChart } from "@/components/ui/bar-chart"

const desktop = [190, 250, 227, 238, 228, 158, 173, 215]
const mobile = [156, 110, 99, 101, 76, 112, 158, 147]
const data = desktop.map((value, i) => ({ day: `${i + 1} نوفمبر`, desktop: value, mobile: mobile[i] }))

// "Desktop" · "Mobile"
const config = { desktop: { label: "سطح المكتب" }, mobile: { label: "الجوال" } }

/** The first day stands on the right, and ArrowLeft moves to the next one. The text is Arabic (lang="ar"), as in a real RTL app. */
export default function BarChartRtl() {
  return (
    <DirectionProvider direction="rtl">
      <div dir="rtl" lang="ar" className="w-full max-w-xl">
        {/* "Visitors by day" */}
        <BarChart showLegend data={data} index="day" categories={["desktop", "mobile"]} config={config} title="الزوار حسب اليوم" />
      </div>
    </DirectionProvider>
  )
}
