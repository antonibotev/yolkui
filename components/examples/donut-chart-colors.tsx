"use client"

import { DonutChart } from "@/components/ui/donut-chart"

const data = [
  { plan: "used", accounts: 740 },
  { plan: "free", accounts: 260 },
]

const config = {
  used: { label: "Paid", color: "var(--chart-1)" },
  free: { label: "Free", color: "var(--border)" },
}

/** config gives a part a color and a label of your own, by its name in the data. */
export default function DonutChartColors() {
  return (
    <div className="w-full max-w-xl">
      <DonutChart showLegend data={data} index="plan" category="accounts" config={config} title="Accounts by plan" label="Accounts" />
    </div>
  )
}
