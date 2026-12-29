"use client"

import { ScatterChart } from "@/components/ui/scatter-chart"

const data = [
  { street: "Oak Street", size: 28, rent: 820, area: "Center" },
  { street: "Mill Lane", size: 34, rent: 1090, area: "Center" },
  { street: "King Street", size: 41, rent: 1240, area: "Center" },
  { street: "Park Road", size: 46, rent: 1180, area: "Center" },
  { street: "Bridge Street", size: 52, rent: 1450, area: "Center" },
  { street: "Queen Street", size: 58, rent: 1590, area: "Center" },
  { street: "Market Square", size: 66, rent: 1720, area: "Center" },
  { street: "Station Road", size: 74, rent: 1980, area: "Center" },
  { street: "Church Street", size: 83, rent: 2160, area: "Center" },
  { street: "Elm Drive", size: 33, rent: 610, area: "Suburb" },
  { street: "Hill Road", size: 44, rent: 760, area: "Suburb" },
  { street: "Lake View", size: 51, rent: 790, area: "Suburb" },
  { street: "Pine Avenue", size: 59, rent: 980, area: "Suburb" },
  { street: "Maple Drive", size: 68, rent: 1010, area: "Suburb" },
  { street: "Garden Road", size: 76, rent: 1190, area: "Suburb" },
  { street: "Forest Lane", size: 88, rent: 1310, area: "Suburb" },
  { street: "Meadow Way", size: 96, rent: 1480, area: "Suburb" },
]

/** showLegend names the groups above the chart, and showYAxis writes the values at the side. */
export default function ScatterChartLegend() {
  return (
    <div className="w-full max-w-xl">
      <ScatterChart
        showLegend
        showYAxis
        heading={
          <>
            <div className="text-body-sm text-muted-foreground">Average rent</div>
            <div className="text-h3 tabular-nums">€1,256</div>
          </>
        }
        data={data}
        index="street"
        x="size"
        y="rent"
        category="area"
        xLabel="Size"
        yLabel="Rent"
        xFormatter={(value) => `${value} m²`}
        yFormatter={(value) => `€${value.toLocaleString("en-US")}`}
        title="Rent by size, with a legend and values"
      />
    </div>
  )
}
