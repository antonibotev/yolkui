"use client"

import { Radar, RadarChart, PolarAngleAxis, PolarGrid } from "recharts"

import { type ChartConfig, ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"

const data = [
  { skill: "Speed", city: 88, trail: 54 },
  { skill: "Grip", city: 52, trail: 93 },
  { skill: "Weight", city: 81, trail: 60 },
  { skill: "Comfort", city: 74, trail: 79 },
  { skill: "Price", city: 66, trail: 48 },
  { skill: "Range", city: 70, trail: 85 },
]

const config = {
  city: { label: "City bike", color: "var(--chart-1)" },
  trail: { label: "Trail bike", color: "var(--chart-2)" },
} satisfies ChartConfig

/** A radar chart from Recharts' own parts: two bikes over six scores, with a tooltip and a legend. */
export default function ChartDemo() {
  return (
    <ChartContainer config={config} className="aspect-square w-full max-w-sm">
      <RadarChart accessibilityLayer data={data} aria-label="City bike and trail bike, six scores out of 100">
        <PolarGrid />
        <PolarAngleAxis dataKey="skill" />
        <ChartTooltip content={<ChartTooltipContent />} />
        <ChartLegend content={<ChartLegendContent />} />
        <Radar dataKey="city" stroke="var(--color-city)" strokeWidth={2} fill="var(--color-city)" fillOpacity={0.12} />
        <Radar dataKey="trail" stroke="var(--color-trail)" strokeWidth={2} fill="var(--color-trail)" fillOpacity={0.12} />
      </RadarChart>
    </ChartContainer>
  )
}
