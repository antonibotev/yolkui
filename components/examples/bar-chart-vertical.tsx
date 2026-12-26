"use client"

import { BarChart } from "@/components/ui/bar-chart"

const data = [
  { page: "Home", views: 1840 },
  { page: "Getting started", views: 1210 },
  { page: "Pricing", views: 905 },
  { page: "Changelog", views: 430 },
  { page: "Contact", views: 120 },
]

/** Bars that run across, for names that are too long to stand under a bar. */
export default function BarChartVertical() {
  return (
    <div className="w-full max-w-xl">
      <BarChart
        layout="vertical"
        data={data}
        index="page"
        categories={["views"]}
        config={{ views: { label: "Views" } }}
        title="Views by page"
      />
    </div>
  )
}
