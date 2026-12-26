"use client"

import { CartesianGrid, Scatter, ScatterChart, XAxis, YAxis } from "recharts"

import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"

const data = [
  { size: 28, rent: 820 },
  { size: 34, rent: 940 },
  { size: 41, rent: 1010 },
  { size: 46, rent: 1180 },
  { size: 52, rent: 1150 },
  { size: 58, rent: 1390 },
  { size: 63, rent: 1340 },
  { size: 71, rent: 1560 },
  { size: 78, rent: 1710 },
  { size: 86, rent: 1690 },
  { size: 95, rent: 2040 },
]

const config = {
  size: { label: "Size, m²" },
  rent: { label: "Rent, €" },
} satisfies ChartConfig

/** A scatter chart: each dot is one flat, placed by its size and its rent. */
export default function ChartScatter() {
  return (
    <ChartContainer config={config} className="min-h-52 w-full max-w-xl">
      <ScatterChart accessibilityLayer title="Rent by size of the flat" margin={{ top: 8, right: 8 }}>
        <CartesianGrid />
        <XAxis type="number" dataKey="size" name="size" domain={[20, 100]} tickLine={false} axisLine={false} tickMargin={8} />
        <YAxis type="number" dataKey="rent" name="rent" domain={[500, 2500]} tickLine={false} axisLine={false} width={44} />
        <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel hideIndicator />} />
        <Scatter data={data} fill="var(--chart-1)" />
      </ScatterChart>
    </ChartContainer>
  )
}
