"use client"

import { RadarChart } from "@/components/ui/radar-chart"

const data = [
  { score: "Speed", city: 88, trail: 54, road: 95 },
  { score: "Grip", city: 52, trail: 93, road: 41 },
  { score: "Weight", city: 61, trail: 48, road: 90 },
  { score: "Comfort", city: 84, trail: 72, road: 45 },
  { score: "Price", city: 76, trail: 58, road: 36 },
  { score: "Range", city: 70, trail: 85, road: 62 },
]

const config = { city: { label: "City bike" }, trail: { label: "Trail bike" }, road: { label: "Road bike" } }

/** Three shapes drawn as lines only, so none of them covers another. */
export default function RadarChartLines() {
  return (
    <div className="w-full max-w-xl">
      <RadarChart filled={false} data={data} index="score" categories={["city", "trail", "road"]} config={config} maxValue={100} title="Three bikes, six scores out of 100" />
    </div>
  )
}
