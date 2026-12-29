"use client"

import { ScatterChart } from "@/components/ui/scatter-chart"

const data = [
  { street: "Oak Street", size: 28, rent: 820 },
  { street: "Mill Lane", size: 34, rent: 1090 },
  { street: "King Street", size: 41, rent: 1240 },
  { street: "Park Road", size: 46, rent: 1180 },
  { street: "Bridge Street", size: 52, rent: 1450 },
  { street: "Queen Street", size: 58, rent: 1590 },
  { street: "Market Square", size: 66, rent: 1720 },
  { street: "Station Road", size: 74, rent: 1980 },
  { street: "Church Street", size: 83, rent: 2160 },
  { street: "Elm Drive", size: 33, rent: 610 },
  { street: "Hill Road", size: 44, rent: 760 },
  { street: "Lake View", size: 51, rent: 790 },
  { street: "Pine Avenue", size: 59, rent: 980 },
  { street: "Maple Drive", size: 68, rent: 1010 },
  { street: "Garden Road", size: 76, rent: 1190 },
  { street: "Forest Lane", size: 88, rent: 1310 },
  { street: "Meadow Way", size: 96, rent: 1480 },
]

/** Each dot is one flat, placed by its size and its rent. Hover a dot, or focus the chart and press the arrow keys. */
export default function ScatterChartDemo() {
  return (
    <div className="w-full max-w-xl">
      <ScatterChart
        data={data}
        index="street"
        x="size"
        y="rent"
        xLabel="Size"
        yLabel="Rent"
        xFormatter={(value) => `${value} m²`}
        yFormatter={(value) => `€${value.toLocaleString("en-US")}`}
        title="Rent by size of the flat"
      />
    </div>
  )
}
