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

/** showLegend names the shapes above the chart, and showValues writes the scale on the rings. */
export default function RadarChartLegend() {
  return (
    <div className="w-full max-w-xl">
      <RadarChart
        showLegend
        showValues
        data={data}
        index="score"
        categories={["city", "trail"]}
        config={config}
        maxValue={100}
        title="City bike and trail bike, with a legend and the scale"
        className="h-92"
        heading={
          <>
            <div className="text-body-sm text-muted-foreground">Bikes</div>
            <div className="text-h3">Six scores</div>
          </>
        }
      />
    </div>
  )
}
