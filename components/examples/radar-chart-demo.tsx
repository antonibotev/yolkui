"use client"

import { RadarChart } from "@/components/ui/radar-chart"

const data = [
  { score: "Speed", city: 88, trail: 54 },
  { score: "Grip", city: 52, trail: 93 },
  { score: "Weight", city: 61, trail: 48 },
  { score: "Comfort", city: 84, trail: 72 },
  { score: "Price", city: 76, trail: 58 },
  { score: "Range", city: 70, trail: 85 },
]

const config = { city: { label: "City bike" }, trail: { label: "Trail bike" } }

/** Two bikes over six scores. Hover a corner, or focus the chart and press the arrow keys. */
export default function RadarChartDemo() {
  return (
    <div className="w-full max-w-xl">
      <RadarChart data={data} index="score" categories={["city", "trail"]} config={config} maxValue={100} title="City bike and trail bike, six scores out of 100" />
    </div>
  )
}
