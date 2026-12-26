"use client"

import { DirectionProvider } from "@base-ui/react/direction-provider"

import { DonutChart } from "@/components/ui/donut-chart"

// "Desktop" · "Mobile" · "Tablet"
const data = [
  { device: "سطح المكتب", visitors: 3150 },
  { device: "الجوال", visitors: 1970 },
  { device: "الجهاز اللوحي", visitors: 1235 },
]

/** The list stands on the left of the ring and reads from the right. The text is Arabic (lang="ar"), as in a real RTL app. */
export default function DonutChartRtl() {
  return (
    <DirectionProvider direction="rtl">
      <div dir="rtl" lang="ar" className="w-full max-w-xl">
        {/* "Visitors by device" · "Visitors" */}
        <DonutChart showLegend data={data} index="device" category="visitors" title="الزوار حسب الجهاز" label="الزوار" />
      </div>
    </DirectionProvider>
  )
}
