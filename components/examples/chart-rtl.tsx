"use client"

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"

import { type ChartConfig, ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"

// "January" to "June"
const data = [
  { month: "يناير", desktop: 186, mobile: 80 },
  { month: "فبراير", desktop: 305, mobile: 200 },
  { month: "مارس", desktop: 237, mobile: 120 },
  { month: "أبريل", desktop: 173, mobile: 190 },
  { month: "مايو", desktop: 209, mobile: 130 },
  { month: "يونيو", desktop: 214, mobile: 140 },
]

// "Desktop" · "Mobile"
const config = {
  desktop: { label: "سطح المكتب", color: "var(--chart-1)" },
  mobile: { label: "الجوال", color: "var(--chart-2)" },
} satisfies ChartConfig

/** A right to left chart: the months run from the right, and the value axis sits on the right. Recharts draws left to right, so `reversed` on the axis and `orientation="right"` are yours to set. The text is Arabic (lang="ar"), as in a real RTL app. */
export default function ChartRtl() {
  return (
    <ChartContainer dir="rtl" lang="ar" config={config} className="min-h-52 w-full max-w-xl">
      {/* "Visitors by month" */}
      <BarChart accessibilityLayer data={data} aria-label="الزوار حسب الشهر">
        <CartesianGrid vertical={false} />
        <XAxis dataKey="month" reversed tickLine={false} tickMargin={10} axisLine={false} />
        <YAxis orientation="right" tickLine={false} axisLine={false} width={32} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <ChartLegend content={<ChartLegendContent />} />
        <Bar dataKey="desktop" fill="var(--color-desktop)" radius={2} />
        <Bar dataKey="mobile" fill="var(--color-mobile)" radius={2} />
      </BarChart>
    </ChartContainer>
  )
}
