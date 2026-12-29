"use client"

import { DirectionProvider } from "@base-ui/react/direction-provider"

import { ScatterChart } from "@/components/ui/scatter-chart"

// "Center" · "Suburb"
const center = "المركز"
const suburb = "الضاحية"

const data = [
  { size: 28, rent: 820, area: center },
  { size: 34, rent: 1090, area: center },
  { size: 41, rent: 1240, area: center },
  { size: 46, rent: 1180, area: center },
  { size: 52, rent: 1450, area: center },
  { size: 58, rent: 1590, area: center },
  { size: 66, rent: 1720, area: center },
  { size: 74, rent: 1980, area: center },
  { size: 83, rent: 2160, area: center },
  { size: 33, rent: 610, area: suburb },
  { size: 44, rent: 760, area: suburb },
  { size: 51, rent: 790, area: suburb },
  { size: 59, rent: 980, area: suburb },
  { size: 68, rent: 1010, area: suburb },
  { size: 76, rent: 1190, area: suburb },
  { size: 88, rent: 1310, area: suburb },
  { size: 96, rent: 1480, area: suburb },
]

/** The sizes run from the right, and ArrowLeft moves to the next dot. The text is Arabic (lang="ar"), as in a real RTL app. */
export default function ScatterChartRtl() {
  return (
    <DirectionProvider direction="rtl">
      <div dir="rtl" lang="ar" className="w-full max-w-xl">
        {/* "Rent by size", "Size", "Rent" */}
        <ScatterChart showLegend data={data} x="size" y="rent" category="area" xLabel="المساحة" yLabel="الإيجار" title="الإيجار حسب المساحة" />
      </div>
    </DirectionProvider>
  )
}
