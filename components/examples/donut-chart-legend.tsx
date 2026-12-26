"use client"

import { DonutChart } from "@/components/ui/donut-chart"

const data = [
  { team: "Engineering", cost: 48200 },
  { team: "Marketing", cost: 21400 },
  { team: "Sales", cost: 17900 },
  { team: "Support", cost: 9600 },
  { team: "Other", cost: 4300 },
]

/** The list beside the ring holds every value and its share. */
export default function DonutChartLegend() {
  return (
    <div className="w-full max-w-xl">
      <DonutChart showLegend data={data} index="team" category="cost" title="Spend by team" label="This month" valueFormatter={(value) => `$${(value / 1000).toFixed(1)}K`} />
    </div>
  )
}
