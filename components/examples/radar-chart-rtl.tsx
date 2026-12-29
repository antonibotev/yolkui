"use client"

import { DirectionProvider } from "@base-ui/react/direction-provider"

import { RadarChart } from "@/components/ui/radar-chart"

// "Speed" · "Grip" · "Weight" · "Comfort" · "Price" · "Range"
const data = [
  { score: "السرعة", city: 88, trail: 54 },
  { score: "الثبات", city: 52, trail: 93 },
  { score: "الوزن", city: 61, trail: 48 },
  { score: "الراحة", city: 84, trail: 72 },
  { score: "السعر", city: 76, trail: 58 },
  { score: "المدى", city: 70, trail: 85 },
]

// "City bike" · "Trail bike"
const config = { city: { label: "دراجة المدينة" }, trail: { label: "دراجة الجبل" } }

/** The scores run the same way round, and the legend and the tooltip read from the right. The text is Arabic (lang="ar"), as in a real RTL app. */
export default function RadarChartRtl() {
  return (
    <DirectionProvider direction="rtl">
      <div dir="rtl" lang="ar" className="w-full max-w-xl">
        {/* "Two bikes, six scores" */}
        <RadarChart showLegend data={data} index="score" categories={["city", "trail"]} config={config} maxValue={100} title="دراجتان وستة تقييمات" />
      </div>
    </DirectionProvider>
  )
}
